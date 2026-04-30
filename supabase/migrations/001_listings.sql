create table public.listings (
  id uuid primary key default gen_random_uuid(),
  mls_id text unique,
  address text not null,
  city text,
  price text,
  beds integer,
  baths integer,
  sqft text,
  status text not null default 'For Sale',
  tag text,
  image_url text,
  featured boolean not null default false,
  display_order integer not null default 0,
  mls_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_listings_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

alter table public.listings enable row level security;

create policy "Anyone can read listings"
  on public.listings for select
  using (true);

create policy "Authenticated users can insert"
  on public.listings for insert
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can update"
  on public.listings for update
  using (auth.role() = 'authenticated');

create policy "Authenticated users can delete"
  on public.listings for delete
  using (auth.role() = 'authenticated');
