create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  service_slug text not null,
  city text not null,
  pickup_address text not null,
  destination text,
  start_at timestamptz not null,
  duration_hours int,
  trip_type text,
  transmission text not null default 'manual',
  vehicle_type text,
  notes text,
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'REQUESTED',
  payment_status text not null default 'PENDING',
  created_at timestamptz not null default now()
);
create index on public.bookings (reference, customer_phone);
grant all on public.bookings to service_role;
alter table public.bookings enable row level security;

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind text not null,
  company text,
  contact_name text not null,
  phone text not null,
  email text,
  city text not null,
  drivers_needed int,
  details text,
  status text not null default 'NEW',
  created_at timestamptz not null default now()
);
grant all on public.quote_requests to service_role;
alter table public.quote_requests enable row level security;

create table public.driver_applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  full_name text not null,
  phone text not null,
  email text,
  city text not null,
  preferred_areas text,
  experience_years int not null,
  licence_number text not null,
  licence_expiry date,
  id_type text,
  id_last4 text,
  police_verification text not null default 'not_started',
  transmissions text[] not null default '{}',
  services text[] not null default '{}',
  availability text,
  consent boolean not null default false,
  status text not null default 'SUBMITTED',
  created_at timestamptz not null default now()
);
grant all on public.driver_applications to service_role;
alter table public.driver_applications enable row level security;

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  message text not null,
  created_at timestamptz not null default now()
);
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;