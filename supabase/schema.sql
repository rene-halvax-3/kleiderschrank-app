-- Kleiderschrank-App – Datenbank einrichten (im selben Supabase-Projekt wie Essensplaner und CrossFit-App)
-- Supabase: SQL Editor -> New query -> alles einfügen -> Run. Kann gefahrlos mehrmals ausgeführt werden.
-- Nutzt die vorhandene Tabelle public.members. Zugriff hat nur René (person = 'rene').

create or replace function public.my_person() returns text
language sql stable security definer set search_path = public as $$
  select person from public.members where lower(email) = lower(auth.jwt() ->> 'email') limit 1;
$$;
grant execute on function public.my_person() to authenticated;

create or replace function public.kl_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_person() = 'rene', false);
$$;
grant execute on function public.kl_owner() to authenticated;

-- Kleidungsstücke (Merkmale als JSON, Fotos im privaten Speicher)
create table if not exists public.kl_items (
  id         uuid primary key default gen_random_uuid(),
  data       jsonb not null default '{}'::jsonb,
  foto       text,
  etikett    text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tagesplan: je Tag Anlass, Termin, Outfit, getragen
create table if not exists public.kl_plan (
  date       date primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Lieblings-Outfits
create table if not exists public.kl_outfits (
  id         uuid primary key default gen_random_uuid(),
  data       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Einstellungen (z. B. Größen)
create table if not exists public.kl_settings (
  id         text primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.kl_items    enable row level security;
alter table public.kl_plan     enable row level security;
alter table public.kl_outfits  enable row level security;
alter table public.kl_settings enable row level security;

drop policy if exists "kl nur rene" on public.kl_items;
create policy "kl nur rene" on public.kl_items for all to authenticated using (public.kl_owner()) with check (public.kl_owner());
drop policy if exists "kl nur rene" on public.kl_plan;
create policy "kl nur rene" on public.kl_plan for all to authenticated using (public.kl_owner()) with check (public.kl_owner());
drop policy if exists "kl nur rene" on public.kl_outfits;
create policy "kl nur rene" on public.kl_outfits for all to authenticated using (public.kl_owner()) with check (public.kl_owner());
drop policy if exists "kl nur rene" on public.kl_settings;
create policy "kl nur rene" on public.kl_settings for all to authenticated using (public.kl_owner()) with check (public.kl_owner());

grant select, insert, update, delete on public.kl_items, public.kl_plan, public.kl_outfits, public.kl_settings to authenticated;
revoke all on public.kl_items, public.kl_plan, public.kl_outfits, public.kl_settings from anon;

-- Privater Foto-Speicher (nicht öffentlich, Fotos nur mit Anmeldung sichtbar)
insert into storage.buckets (id, name, public) values ('kleiderschrank', 'kleiderschrank', false)
on conflict (id) do update set public = false;

drop policy if exists "kl fotos lesen" on storage.objects;
create policy "kl fotos lesen" on storage.objects for select to authenticated
  using (bucket_id = 'kleiderschrank' and public.kl_owner());
drop policy if exists "kl fotos schreiben" on storage.objects;
create policy "kl fotos schreiben" on storage.objects for insert to authenticated
  with check (bucket_id = 'kleiderschrank' and public.kl_owner());
drop policy if exists "kl fotos aendern" on storage.objects;
create policy "kl fotos aendern" on storage.objects for update to authenticated
  using (bucket_id = 'kleiderschrank' and public.kl_owner());
drop policy if exists "kl fotos loeschen" on storage.objects;
create policy "kl fotos loeschen" on storage.objects for delete to authenticated
  using (bucket_id = 'kleiderschrank' and public.kl_owner());
