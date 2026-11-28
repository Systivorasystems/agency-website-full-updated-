-- ===== Roles =====
create type public.app_role as enum ('admin', 'editor');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users see their own roles" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- The very first account created becomes the admin; later sign-ups get no access.
create or replace function public.grant_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(4242);
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_first_admin after insert on auth.users
  for each row execute function public.grant_first_admin();

-- ===== Shared helpers =====
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- ===== Audit log =====
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  table_name text not null,
  action text not null,
  record_id text,
  summary text,
  created_at timestamptz not null default now()
);
grant select on public.admin_audit_log to authenticated;
grant all on public.admin_audit_log to service_role;
alter table public.admin_audit_log enable row level security;
create policy "Admins read audit log" on public.admin_audit_log for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
create index admin_audit_log_created_idx on public.admin_audit_log (created_at desc);

create or replace function public.log_admin_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare rec jsonb; label text;
begin
  if tg_op = 'DELETE' then rec := to_jsonb(old); else rec := to_jsonb(new); end if;
  label := coalesce(rec->>'title', rec->>'client_name', rec->>'name', rec->>'email', rec->>'key');
  insert into public.admin_audit_log (actor_id, table_name, action, record_id, summary)
  values (auth.uid(), tg_table_name, lower(tg_op), coalesce(rec->>'id', rec->>'key'), label);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

-- ===== Enquiries (contact form + demo requests) =====
create type public.enquiry_kind as enum ('contact', 'demo');
create type public.enquiry_status as enum ('new', 'in_progress', 'replied', 'won', 'closed', 'spam');

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind public.enquiry_kind not null default 'contact',
  name text not null,
  email text not null,
  phone text,
  organisation text,
  subject text,
  service text,
  product text,
  message text not null,
  budget text,
  timeline text,
  contact_preference text,
  preferred_demo_time text,
  consent boolean not null default false,
  status public.enquiry_status not null default 'new',
  assigned_to text,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update, delete on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
alter table public.enquiries enable row level security;
create policy "Admins read enquiries" on public.enquiries for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update enquiries" on public.enquiries for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete enquiries" on public.enquiries for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_status_idx on public.enquiries (status);
create index enquiries_email_idx on public.enquiries (lower(email), created_at desc);
create trigger enquiries_touch before update on public.enquiries for each row execute function public.touch_updated_at();
create trigger enquiries_audit after update or delete on public.enquiries for each row execute function public.log_admin_change();

-- ===== Projects =====
create type public.project_status as enum ('completed', 'in_progress', 'concept', 'internal', 'coming_soon');
create type public.project_work_type as enum ('client', 'internal', 'concept', 'product');

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  category text not null default 'Websites',
  tags text[] not null default '{}',
  image_url text,
  image_alt text,
  live_url text,
  repo_url text,
  status public.project_status not null default 'completed',
  work_type public.project_work_type,
  icon text not null default 'globe',
  tone text not null default 'violet',
  summary text,
  challenge text,
  solution text,
  features text[] not null default '{}',
  role text,
  outcome text,
  gallery text[] not null default '{}',
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_category_check check (category in ('Web Apps', 'E-Commerce', 'Dashboards', 'Websites'))
);
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant all on public.projects to service_role;
alter table public.projects enable row level security;
create policy "Anyone reads published projects" on public.projects for select to anon, authenticated using (published or public.has_role(auth.uid(), 'admin'));
create policy "Admins insert projects" on public.projects for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update projects" on public.projects for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete projects" on public.projects for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create index projects_order_idx on public.projects (sort_order, created_at);
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();
create trigger projects_audit after insert or update or delete on public.projects for each row execute function public.log_admin_change();

-- ===== Blog =====
create type public.post_status as enum ('draft', 'published');

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'Technology',
  tags text[] not null default '{}',
  cover_url text,
  cover_alt text,
  author_name text not null default 'Systivora Team',
  status public.post_status not null default 'draft',
  published_at timestamptz,
  reading_minutes integer not null default 5,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
grant all on public.blog_posts to service_role;
alter table public.blog_posts enable row level security;
create policy "Anyone reads published posts" on public.blog_posts for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or public.has_role(auth.uid(), 'admin'));
create policy "Admins insert posts" on public.blog_posts for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update posts" on public.blog_posts for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete posts" on public.blog_posts for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create index blog_posts_published_idx on public.blog_posts (status, published_at desc);
create trigger blog_posts_touch before update on public.blog_posts for each row execute function public.touch_updated_at();
create trigger blog_posts_audit after insert or update or delete on public.blog_posts for each row execute function public.log_admin_change();

-- ===== Testimonials =====
create type public.moderation_status as enum ('pending', 'approved', 'rejected');

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  company text,
  role text,
  photo_url text,
  message text not null,
  rating integer not null default 5,
  status public.moderation_status not null default 'pending',
  permission_confirmed boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint testimonials_rating_check check (rating between 1 and 5)
);
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Anyone reads approved testimonials" on public.testimonials for select to anon, authenticated
  using (status = 'approved' or public.has_role(auth.uid(), 'admin'));
create policy "Admins insert testimonials" on public.testimonials for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update testimonials" on public.testimonials for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete testimonials" on public.testimonials for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create trigger testimonials_touch before update on public.testimonials for each row execute function public.touch_updated_at();
create trigger testimonials_audit after insert or update or delete on public.testimonials for each row execute function public.log_admin_change();

-- ===== Newsletter =====
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text,
  consent_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index newsletter_email_unique on public.newsletter_subscribers (lower(email));
grant select, update, delete on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
alter table public.newsletter_subscribers enable row level security;
create policy "Admins read subscribers" on public.newsletter_subscribers for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update subscribers" on public.newsletter_subscribers for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete subscribers" on public.newsletter_subscribers for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ===== Site settings (public values only) =====
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Anyone reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins insert settings" on public.site_settings for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update settings" on public.site_settings for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger site_settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();
create trigger site_settings_audit after insert or update on public.site_settings for each row execute function public.log_admin_change();

-- ===== Media storage (private bucket "media"; the site serves files through /media/*) =====
create policy "Admins read media" on storage.objects for select to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(), 'admin'));
create policy "Admins upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.has_role(auth.uid(), 'admin'));
create policy "Admins update media" on storage.objects for update to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(), 'admin'));
create policy "Admins delete media" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(), 'admin'));

-- ===== Seed data =====
insert into public.site_settings (key, value) values
  ('stats', '{"projects":"16+","clients":"5+","years":"3+","technologies":"20+","support":"24/7","replyTime":"24h"}'::jsonb);

insert into public.projects (slug, title, subtitle, category, tags, image_url, live_url, status, icon, tone, sort_order) values
  ('vantage-digital-bank', 'Vantage Digital Bank', 'Fintech Web Application', 'Web Apps', '{React,Node.js,MongoDB}', '/__l5e/assets-v1/0932317d-4a38-4dbe-8394-18c694d4c6c7/project-vantage.jpg', 'https://vantage-banking-client.vercel.app/dashboard', 'completed', 'landmark', 'blue', 1),
  ('ai-health-guard', 'AI Health Guard', 'AI Healthcare Platform', 'Web Apps', '{Next.js,Python,AI}', '/__l5e/assets-v1/51691189-02bb-41f7-ac58-b9530890314e/project-ai-health.jpg', 'https://ai-health-guard-8jp3.vercel.app/', 'completed', 'heart-pulse', 'rose', 2),
  ('beautixs', 'Beautixs', 'Beauty & Wellness Platform', 'E-Commerce', '{WordPress,WooCommerce}', '/__l5e/assets-v1/03a2a136-62bb-4d48-a347-c6694dcbb6d1/project-beautixs.jpg', 'https://beautixs.vercel.app/', 'completed', 'flower', 'magenta', 3),
  ('visionx-creator-cloud', 'VisionX Creator Cloud', 'Content Management Platform', 'Dashboards', '{React,Node.js,AWS}', '/__l5e/assets-v1/f9c02427-f50f-4bf8-9a63-bc6b58ac7908/project-visionx.jpg', 'https://visionx-creator-cloud.vercel.app/', 'completed', 'cloud', 'sky', 4),
  ('karvaan', 'Karvaan', 'Handcrafted Home & Textiles Store', 'E-Commerce', '{React,Laravel,MySQL}', '/__l5e/assets-v1/6b102aad-7361-4db7-8d55-1d5acbf492c2/project-ecommerce.jpg', 'https://e-commerce-b3ov.vercel.app/', 'completed', 'shopping-cart', 'cyan', 5),
  ('agentops', 'AgentOps', 'AI Agent Management', 'Dashboards', '{Next.js,Python,PostgreSQL}', '/__l5e/assets-v1/ab60cc51-a8ca-4838-a0cc-f684b9f39c0a/project-agentops.jpg', 'https://agentops-tan.vercel.app/', 'completed', 'bot', 'violet', 6),
  ('iced-tea-house', 'Iced Tea House', 'Café Management System', 'Dashboards', '{React,TypeScript,Tailwind}', '/__l5e/assets-v1/33d43c94-435c-4012-865f-defee886abdc/project-iced-tea-house.jpg', 'https://iceteahouse.netlify.app', 'completed', 'cup-soda', 'emerald', 7),
  ('erp-system', 'ERP System', 'Business ERP Solution', 'Dashboards', '{React,Node.js,MySQL}', '/__l5e/assets-v1/aa5e4e4d-6c68-440d-a8f9-ee09b2d8f166/project-erp.jpg', null, 'coming_soon', 'boxes', 'sky', 8),
  ('woodoraa', 'Woodoraa', 'CNC & Handmade Craft Store', 'E-Commerce', '{Next.js,Tailwind,MongoDB}', '/__l5e/assets-v1/49c4ddc2-c1e6-4f91-b9cf-4584b7a9b366/project-woodcraft.jpg', null, 'completed', 'armchair', 'orange', 9),
  ('skyline-hotel', 'SkyLine Hotel', 'Hotel Management', 'Websites', '{React,Node.js,MySQL}', '/__l5e/assets-v1/13efe858-a168-48d6-ac64-43d87a884334/project-skyline.jpg', null, 'completed', 'hotel', 'blue', 10),
  ('ssc-lms', 'SSC LMS', 'Learning Management', 'Web Apps', '{React,Laravel,MySQL}', '/__l5e/assets-v1/42db380a-c4cd-4f7d-9000-0349bbaf7c7d/project-ssc-lms.jpg', null, 'completed', 'graduation-cap', 'violet', 11),
  ('dreamhouse', 'DreamHouse', 'Real Estate Platform', 'Websites', '{React,Firebase}', '/__l5e/assets-v1/7a26881a-5971-4ee6-8f5e-6ca4c73578da/project-dreamhouse.jpg', null, 'completed', 'house', 'emerald', 12),
  ('foodiehub', 'FoodieHub', 'Food Delivery Platform', 'Web Apps', '{Flutter,Firebase}', '/__l5e/assets-v1/4a69c12c-de6d-411e-9bc3-96a2221fedfc/project-foodiehub.jpg', null, 'completed', 'utensils', 'amber', 13),
  ('travelgo', 'TravelGo', 'Travel Booking Website', 'Websites', '{Next.js,Node.js}', '/__l5e/assets-v1/233aa9e3-9901-4963-9481-8aa269d2eb3f/project-travelgo.jpg', null, 'completed', 'plane', 'cyan', 14),
  ('smilecare-dental-clinic', 'SmileCare Dental Clinic', 'Dental Clinic Website', 'Websites', '{WordPress,Elementor}', '/__l5e/assets-v1/f9e50ce0-31fe-43ea-a6c4-6b224c414810/project-smilecare.jpg', null, 'completed', 'smile', 'sky', 15),
  ('fitzone', 'FitZone', 'Gym & Fitness Website', 'Websites', '{WordPress,Elementor}', '/__l5e/assets-v1/63f37537-befe-4d02-877b-56a01379abf3/project-fitzone.jpg', null, 'completed', 'dumbbell', 'rose', 16);

-- Original site testimonials: only some are confirmed real, so all start hidden until the owner approves them.
insert into public.testimonials (client_name, company, role, message, rating, status, sort_order) values
  ('Ahmed Raza', 'TechNova', 'CEO', 'Systivora Systems delivered an amazing website for our business. Highly professional and on time.', 5, 'pending', 1),
  ('Sarah Khan', 'Beautixs', 'Founder', 'Their team is very skilled and supportive. They turned our ideas into a beautiful reality.', 5, 'pending', 2),
  ('Hamza Ali', 'CloudSync', 'CTO', 'Best IT company! Great communication, quality work and excellent support throughout.', 5, 'pending', 3),
  ('Usman Tariq', 'BrightPath', 'Director', 'They understood exactly what we needed and delivered a fast, modern platform. Truly a reliable tech partner.', 5, 'pending', 4);

insert into public.blog_posts (slug, title, excerpt, category, tags, cover_url, cover_alt, status, published_at, reading_minutes, content) values
('whats-new-in-react-19', 'What''s New in React 19? Features You Should Know', 'Discover the latest features and improvements in React 19 that change the way modern web apps are built.', 'Web Development', '{React,JavaScript}', '/__l5e/assets-v1/6f0e3603-7cdc-4aed-9ff9-d3a4009623b1/blog-react-19.jpg', 'React logo on a laptop screen', 'published', now() - interval '1 minute', 4,
$$React 19 is the biggest step forward for the library in years. It focuses on making common tasks — loading data, submitting forms and showing pending states — simpler, with less code you have to write yourself.

Actions let you pass an async function straight to a form. React tracks the pending state, handles errors and resets the form for you. Paired with the new useActionState and useFormStatus hooks, most hand-written loading flags disappear.

The use() hook reads a promise or a context during render. Combined with Suspense, it gives a clean way to wait for data without juggling effects.

useOptimistic makes interfaces feel instant: you show the expected result immediately and React rolls it back if the server says no.

There are quality-of-life changes too. ref is now a normal prop, so forwardRef is rarely needed. Document metadata such as <title> and <meta> can be rendered from any component, and stylesheets and scripts get better loading support.

Should you upgrade? For most projects, yes — but test third-party libraries first, and upgrade on a branch with your full test suite running. If you would like help planning an upgrade, get in touch with our team.$$),
('seo-strategies-2026', 'Top SEO Strategies to Rank Higher in 2026', 'Practical SEO strategies that help your website rank higher and attract more organic traffic.', 'SEO & Marketing', '{SEO,Business}', '/__l5e/assets-v1/3e096e86-a718-4cc1-bab5-191ae8c598bd/blog-seo-strategies.jpg', 'Search ranking chart on a screen', 'published', now() - interval '2 minutes', 5,
$$Search engines keep changing, but the fundamentals of good SEO stay surprisingly stable: be fast, be clear and be genuinely useful.

Start with technical health. Every page should load quickly on a phone, have a unique title and description, and be reachable from a sitemap. Fix broken links and make sure important pages are not blocked from indexing.

Write for real questions. Look at what your customers actually ask, then answer those questions in plain language on dedicated pages. One focused page per topic beats one long page that tries to cover everything.

Show expertise. Case studies, author names, real photos and clear contact details all help search engines — and visitors — trust your site.

Use structured data where it is accurate. Organisation, service, article and breadcrumb markup help search engines understand your pages and can improve how they appear in results.

Measure and repeat. Track which pages bring visitors and enquiries, improve the ones that almost rank, and refresh old content instead of letting it go stale.

SEO is a steady habit rather than a one-off project. Small, consistent improvements add up over months.$$),
('ui-ux-trends', 'UI/UX Design Trends Shaping Digital Products This Year', 'The UI/UX design trends shaping the digital experiences people use every day.', 'UI/UX Design', '{UI/UX}', '/__l5e/assets-v1/6a99f0d0-bca3-4454-a9a8-54e2fc45e1ec/blog-uiux-trends.jpg', 'Design wireframes on a tablet', 'published', now() - interval '3 minutes', 4,
$$Good design trends are the ones that make products easier to use, not just nicer to look at. Here are the directions we see making a real difference.

Accessibility first. Strong contrast, readable font sizes, visible focus states and full keyboard support are no longer optional extras. They help everyone, not only people using assistive technology.

Motion with purpose. Subtle animation that explains what just happened — an item moving into a cart, a panel sliding in — helps people follow the interface. Respecting the "reduce motion" setting keeps it comfortable for everyone.

Bold, honest typography. Large headings, generous spacing and short paragraphs make pages easier to scan on small screens.

Personal but private. Interfaces that remember preferences feel helpful, as long as people stay in control of their data and can see why something is shown.

Design systems. Reusable components and shared colour and spacing tokens keep products consistent as they grow and make new features faster to build.

The common thread: design decisions should be tested with real users. A quick usability session often reveals more than weeks of internal debate.$$),
('grow-your-business-online', 'How to Grow Your Business Online in 2026', 'A practical guide to building a strong online presence and growing your business.', 'Business', '{Business,Tips}', '/__l5e/assets-v1/0d14df50-91ae-4528-895b-c320bad9f2bc/blog-grow-business.jpg', 'Growth chart with a rising arrow', 'published', now() - interval '4 minutes', 5,
$$Growing online is less about being everywhere and more about doing a few things well and consistently.

Have a website you control. Social profiles are useful, but your own site is where you set the message, collect enquiries and build trust over time. Make sure it loads fast, works on phones and makes the next step obvious.

Be clear about what you offer. Visitors should understand within a few seconds who you help, what you do and how to get in touch.

Make contacting you effortless. A short enquiry form, a WhatsApp button and a visible email address remove friction. Reply quickly — speed often wins the customer.

Show proof. Real project examples, genuine reviews and clear before-and-after results persuade far more than generic claims.

Pick one or two channels. Whether it is search, LinkedIn or Instagram, focus where your customers already spend time and post regularly.

Measure what matters. Track enquiries and sales, not just likes. Then double down on what works.

Small, steady improvements compound. If you would like a second pair of eyes on your online presence, our team is happy to help.$$),
('cloud-computing-future', 'Cloud Computing: Why It Matters for Growing Businesses', 'How cloud computing is changing the way businesses operate and why it matters for growth.', 'Technology', '{Cloud,Business}', '/__l5e/assets-v1/665b1f8f-c8aa-4bfc-859f-6653e8baf5cf/blog-cloud-computing.jpg', 'Cloud icon connected to devices', 'published', now() - interval '5 minutes', 4,
$$Cloud computing means running software and storing data on managed servers instead of machines in your own office. For growing businesses, that shift brings real advantages.

Pay for what you use. Instead of buying servers up front, you pay monthly for the capacity you need and scale up or down as demand changes.

Work from anywhere. Cloud tools let teams access the same systems securely from the office, from home or on the road.

Reliability and backups. Reputable cloud providers run data centres with redundancy and automated backups that would be expensive to replicate yourself.

Faster delivery. New features and tools can be launched in days rather than months, because the underlying infrastructure is already in place.

There are trade-offs to plan for: costs need monitoring, data protection rules still apply, and access must be locked down with strong passwords and permissions.

The best approach is gradual. Start by moving one system — email, file storage or a customer database — learn from it, and then plan the next step.$$),
('vs-code-extensions', '10 Must-Have VS Code Extensions for Developers', 'Boost your productivity with these essential VS Code extensions every developer should know.', 'Tips & Guides', '{JavaScript,Tips}', '/__l5e/assets-v1/7b266615-f31f-465b-892c-9f4eb9c26d80/blog-vscode-extensions.jpg', 'Code editor on a dark screen', 'published', now() - interval '6 minutes', 4,
$$The right extensions turn VS Code from a good editor into a great one. These are the ones our developers reach for most.

1. ESLint — catches bugs and style issues as you type.
2. Prettier — formats your code automatically so the whole team writes in the same style.
3. GitLens — shows who changed a line and why, right inside the editor.
4. Error Lens — displays errors and warnings inline, next to the code that caused them.
5. Tailwind CSS IntelliSense — autocompletes utility classes and previews colours.
6. Path Intellisense — autocompletes file paths in imports.
7. Thunder Client — a lightweight tool for testing APIs without leaving the editor.
8. Live Share — real-time pair programming with teammates anywhere.
9. Docker — manage containers and images from the sidebar.
10. Code Spell Checker — catches typos in variable names, comments and copy.

A tip: fewer, well-chosen extensions keep the editor fast. Review your list every few months and remove anything you no longer use.$$);
