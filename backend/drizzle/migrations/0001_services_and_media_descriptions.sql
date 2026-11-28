-- ===== Services (edited in admin → Services) =====
create type public.service_group as enum ('development', 'design', 'growth');

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short text not null default '',
  intro text not null default '',
  icon text not null default 'code',
  tone text not null default 'violet',
  service_group public.service_group not null default 'development',
  for_who text[] not null default '{}',
  deliverables text[] not null default '{}',
  included text[] not null default '{}',
  not_included text[] not null default '{}',
  tools text[] not null default '{}',
  seo_title text,
  seo_description text,
  published boolean not null default true,
  show_on_home boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint services_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "Anyone reads published services" on public.services for select to anon, authenticated using (published or public.has_role(auth.uid(), 'admin'));
create policy "Admins insert services" on public.services for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update services" on public.services for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete services" on public.services for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create index services_order_idx on public.services (sort_order, created_at);
create trigger services_touch before update on public.services for each row execute function public.touch_updated_at();
create trigger services_audit after insert or update or delete on public.services for each row execute function public.log_admin_change();

-- ===== Media library descriptions (alt text) for files in the private "media" bucket =====
create table public.media_assets (
  path text primary key,
  alt_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_assets_path_format check (path ~ '^[a-z]+/[A-Za-z0-9._-]+$'),
  constraint media_assets_alt_length check (char_length(alt_text) <= 300)
);
grant select, insert, update, delete on public.media_assets to authenticated;
grant all on public.media_assets to service_role;
alter table public.media_assets enable row level security;
create policy "Admins read media descriptions" on public.media_assets for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins insert media descriptions" on public.media_assets for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update media descriptions" on public.media_assets for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete media descriptions" on public.media_assets for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create trigger media_assets_touch before update on public.media_assets for each row execute function public.touch_updated_at();

-- Audit log labels: also recognise media paths.
create or replace function public.log_admin_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare rec jsonb; label text;
begin
  if tg_op = 'DELETE' then rec := to_jsonb(old); else rec := to_jsonb(new); end if;
  label := coalesce(rec->>'title', rec->>'client_name', rec->>'name', rec->>'email', rec->>'key', rec->>'path');
  insert into public.admin_audit_log (actor_id, table_name, action, record_id, summary)
  values (auth.uid(), tg_table_name, lower(tg_op), coalesce(rec->>'id', rec->>'key', rec->>'path'), label);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
create trigger media_assets_audit after insert or update or delete on public.media_assets for each row execute function public.log_admin_change();

-- Seed the current service catalogue so the site looks the same on first load.
insert into public.services (slug, title, short, intro, icon, tone, service_group, for_who, deliverables, included, not_included, tools, sort_order) values
  ('web-development', 'Web Development', 'Fast, secure and scalable websites built with modern technologies.', 'Custom websites and web applications built with modern frameworks, designed to load fast, rank well and be easy for your team to update.', 'code', 'violet', 'development', array['Businesses that need a professional website or a new version of an old one', 'Start-ups launching a web app or customer portal', 'Teams that need a dashboard or internal tool in the browser']::text[], array['Responsive website or web app', 'Content management or admin area where needed', 'Basic on-page SEO and analytics setup', 'Deployment to your hosting and a handover walkthrough']::text[], array['Discovery call and written scope', 'Design based on your brand', 'Two rounds of revisions per stage', '30 days of post-launch bug fixes']::text[], array['Domain and hosting fees', 'Copywriting and photography unless agreed', 'Paid plugins or third-party subscriptions']::text[], array['React', 'Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS', 'PostgreSQL']::text[], 1),
  ('e-commerce', 'E-Commerce Solutions', 'Powerful online stores that drive sales and growth.', 'Online stores that make it simple to browse, pay and come back, with the product, order and stock tools you need to run the shop day to day.', 'shopping-cart', 'sky', 'development', array['Retailers moving their shop online', 'Brands selling handmade or niche products', 'Stores that have outgrown their current platform']::text[], array['Store front with product, cart and checkout pages', 'Payment gateway and shipping setup', 'Order and inventory management', 'Training for your team']::text[], array['Product catalogue setup (initial batch agreed in scope)', 'Mobile-first checkout', 'Two rounds of revisions per stage', '30 days of post-launch bug fixes']::text[], array['Payment gateway and platform fees', 'Product photography', 'Ongoing product uploads unless on a maintenance plan']::text[], array['WooCommerce', 'Shopify', 'React', 'Next.js', 'Stripe']::text[], 2),
  ('software-development', 'Software Development', 'Custom software tailored to automate and scale your operations.', 'Custom business software that replaces spreadsheets and manual steps — from booking and inventory systems to full management platforms.', 'monitor-smartphone', 'orange', 'development', array['Businesses running key processes on spreadsheets', 'Organisations that need several tools to work together', 'Teams that need role-based access and reporting']::text[], array['Requirements document and system plan', 'Web-based application with user roles', 'Reports and data export', 'Documentation and handover']::text[], array['Milestone-based delivery with demos', 'Testing before each release', 'Two rounds of revisions per milestone', '30 days of post-launch bug fixes']::text[], array['Server and licence costs', 'Data entry or migration beyond what is agreed', 'Hardware']::text[], array['React', 'Node.js', 'Laravel', 'MySQL', 'PostgreSQL', 'Docker']::text[], 3),
  ('website-maintenance', 'Website Maintenance', 'Keep your website updated, secure and performing at its best.', 'Ongoing care for your website: updates, backups, security checks and small content changes, so it keeps working while you run your business.', 'wrench', 'cyan', 'development', array['Businesses without an in-house developer', 'WordPress and WooCommerce site owners', 'Anyone whose website was built by someone who is no longer available']::text[], array['Regular software and plugin updates', 'Backup checks', 'Uptime and security monitoring', 'A monthly summary of work done']::text[], array['Small content and image changes (hours agreed per plan)', 'Fixing issues caused by updates', 'Basic speed checks']::text[], array['Redesigns or new features (quoted separately)', 'Hosting fees', 'Recovery from issues caused by third-party changes outside the plan']::text[], array['WordPress', 'Cloudflare', 'Git']::text[], 4),
  ('ui-ux-design', 'UI/UX Design', 'Intuitive and engaging designs that enhance user experience.', 'User-centred design for websites and apps — from research and wireframes to polished, developer-ready screens.', 'layout-template', 'amber', 'design', array['Start-ups planning a new product', 'Businesses whose website or app is hard to use', 'Development teams that need a designer']::text[], array['User flows and wireframes', 'High-fidelity screens for mobile and desktop', 'Clickable prototype', 'Design files and a simple style guide']::text[], array['Kick-off workshop', 'Two rounds of revisions per stage', 'Developer handover']::text[], array['Development (available as a separate service)', 'Large-scale user research studies', 'Stock image or font licences']::text[], array['Figma', 'Adobe XD', 'Adobe Illustrator']::text[], 5),
  ('graphic-design', 'Graphic Design', 'Creative visuals that communicate your brand effectively.', 'Logos, brand kits, social media graphics and print designs that give your business a consistent, recognisable look.', 'pen-tool', 'magenta', 'design', array['New businesses that need a brand identity', 'Brands refreshing their look', 'Teams that need regular social media graphics']::text[], array['Logo and brand colours', 'Social media templates', 'Print-ready files (flyers, cards, banners)', 'Source files']::text[], array['Initial concepts based on a short brief', 'Two rounds of revisions', 'Files in common formats']::text[], array['Printing costs', 'Stock image or font licences', 'Unlimited revisions']::text[], array['Adobe Photoshop', 'Adobe Illustrator', 'Canva', 'Figma']::text[], 6),
  ('video-editing', 'Video Editing', 'Professional video editing to tell your story impactfully.', 'Editing for promotional videos, reels and product clips — cutting, colour, captions, music and motion graphics.', 'clapperboard', 'rose', 'design', array['Brands posting regularly on social media', 'Businesses creating product or explainer videos', 'Creators who want to save editing time']::text[], array['Edited video in the formats you need', 'Captions and basic motion graphics', 'Versions for different platforms']::text[], array['One round of revisions per video (more by agreement)', 'Royalty-free music from licensed libraries']::text[], array['Filming', 'Paid music or stock footage licences', 'Voice-over artists']::text[], array['Adobe Premiere Pro', 'After Effects', 'CapCut']::text[], 7),
  ('wordpress-development', 'WordPress Development', 'Custom WordPress websites that are easy to manage.', 'WordPress websites you can update yourself — business sites, blogs and WooCommerce stores built on reliable themes and plugins.', 'wordpress', 'blue', 'growth', array['Businesses that want to edit their own content', 'Clinics, gyms, restaurants and service businesses', 'Owners of older WordPress sites that need a rebuild']::text[], array['WordPress site with your pages', 'Contact forms and WhatsApp integration', 'Basic SEO plugin setup', 'Training on updating content']::text[], array['Theme setup or custom design', 'Two rounds of revisions', '30 days of post-launch bug fixes']::text[], array['Hosting and domain', 'Premium theme or plugin licences', 'Content writing unless agreed']::text[], array['WordPress', 'Elementor', 'WooCommerce', 'PHP']::text[], 8),
  ('seo-optimization', 'SEO Optimization', 'Improve your search rankings and drive organic traffic.', 'Technical and on-page SEO that helps search engines understand your website and helps the right customers find you.', 'search', 'emerald', 'growth', array['Businesses that get little traffic from Google', 'New websites that need a solid SEO foundation', 'Local businesses that want to appear in local search']::text[], array['SEO audit with a prioritised fix list', 'On-page improvements (titles, descriptions, headings, internal links)', 'Sitemap, indexing and speed fixes', 'Monthly progress report on retainer plans']::text[], array['Keyword research for your main services', 'Google Search Console setup']::text[], array['Guaranteed rankings (no honest agency can promise them)', 'Paid advertising budgets', 'Large volumes of new content unless agreed']::text[], array['Google Search Console', 'Google Analytics', 'Semrush']::text[], 9);