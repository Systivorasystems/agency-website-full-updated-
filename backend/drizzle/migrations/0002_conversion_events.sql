-- Privacy-conscious conversion counts: no names, emails, IP addresses or cookies — only what was clicked and on which page.
create table public.conversion_events (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  page text not null default '/',
  detail text,
  created_at timestamptz not null default now(),
  constraint conversion_events_event_check check (event in ('quote_click', 'quote_submit', 'whatsapp_click', 'email_click', 'demo_click', 'demo_request')),
  constraint conversion_events_page_check check (char_length(page) <= 200),
  constraint conversion_events_detail_check check (detail is null or char_length(detail) <= 100)
);
grant select on public.conversion_events to authenticated;
grant all on public.conversion_events to service_role;
alter table public.conversion_events enable row level security;
create policy "Admins read conversion events" on public.conversion_events for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create index conversion_events_created_idx on public.conversion_events (created_at desc);