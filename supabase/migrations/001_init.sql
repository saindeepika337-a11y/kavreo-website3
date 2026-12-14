-- Kavreo schema. Run ONCE in Supabase SQL Editor (non-destructive: creates only).
create extension if not exists pgcrypto;

create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, email text, role text not null check (role in ('owner','admin')), created_at timestamptz default now());
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('owner','admin')) $$;

create table public.services (id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, icon text not null default 'target', summary text not null, intro text not null, items text[] not null default '{}', accent text not null default '#A3E635', sort int not null default 0, published boolean not null default true, updated_at timestamptz default now());
create table public.packages (id uuid primary key default gen_random_uuid(), name text unique not null, price text not null, period text, description text, features text[] not null default '{}', highlighted boolean not null default false, sort int not null default 0, published boolean not null default true, updated_at timestamptz default now());
create table public.projects (id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, category text not null, description text not null, body text, cover_url text, accent text not null default '#7547F5', is_demo boolean not null default true, sort int not null default 0, published boolean not null default true, updated_at timestamptz default now());
create table public.posts (id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, excerpt text, body text not null, cover_url text, published boolean not null default false, published_at timestamptz, updated_at timestamptz default now());
create table public.testimonials (id uuid primary key default gen_random_uuid(), quote text not null, name text not null, company text, project_type text, is_placeholder boolean not null default true, published boolean not null default false, updated_at timestamptz default now());
create table public.faqs (id uuid primary key default gen_random_uuid(), question text unique not null, answer text not null, keywords text, sort int not null default 0, published boolean not null default true, updated_at timestamptz default now());

create table public.leads (id uuid primary key default gen_random_uuid(), name text not null, email text, phone text, business text, service text, budget text, message text, source text not null default 'contact_form', status text not null default 'new' check (status in ('new','contacted','qualified','proposal_sent','converted','lost')), follow_up_at date, created_at timestamptz default now());
create table public.lead_notes (id uuid primary key default gen_random_uuid(), lead_id uuid not null references public.leads(id) on delete cascade, author_id uuid references auth.users(id), note text not null, created_at timestamptz default now());
create table public.chat_sessions (id uuid primary key default gen_random_uuid(), lead_id uuid references public.leads(id) on delete set null, transcript jsonb not null default '[]', created_at timestamptz default now());
create table public.settings (key text primary key, value jsonb not null);
create table public.media (id uuid primary key default gen_random_uuid(), path text not null, url text not null, created_at timestamptz default now());
create table public.analytics_events (id bigint generated always as identity primary key, type text not null, path text, created_at timestamptz default now());
create table public.audit_logs (id bigint generated always as identity primary key, actor_id uuid, actor_email text, action text not null, table_name text, record_id text, created_at timestamptz default now());

create index on public.leads (status); create index on public.leads (created_at desc); create index on public.leads (follow_up_at);
create index on public.lead_notes (lead_id); create index on public.posts (published, published_at desc);
create index on public.analytics_events (created_at); create index on public.audit_logs (created_at desc);

-- RLS: public can read only published content; only owner/admin can write.
do $$ declare t text; begin
  foreach t in array array['services','packages','projects','posts','testimonials','faqs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "public read published" on public.%I for select using (published = true)', t);
    execute format('create policy "admin all" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
  foreach t in array array['leads','lead_notes','chat_sessions','media','analytics_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admin all" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select using (id = auth.uid());
alter table public.settings enable row level security;
create policy "public read settings" on public.settings for select using (true);
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());
alter table public.audit_logs enable row level security;
create policy "admin read logs" on public.audit_logs for select using (public.is_admin());
create policy "admin insert logs" on public.audit_logs for insert with check (public.is_admin());
-- Public lead/chat/analytics inserts happen only through server API routes (service role). No public write policies.

insert into storage.buckets (id, name, public) values ('media','media',true) on conflict do nothing;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin upload" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
