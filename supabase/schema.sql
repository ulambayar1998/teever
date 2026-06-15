-- ============================================================
-- TEEVER — Supabase Schema
-- Supabase Dashboard > SQL Editor дээр бүтнээр нь paste хийгээд Run дарна уу
-- ============================================================

create extension if not exists "uuid-ossp";

-- ── Drivers (жолооч бүртгэл, auth.users-тай холбоотой) ──────
create table public.drivers (
  id            uuid references auth.users(id) on delete cascade primary key,
  name          text not null,
  phone         text not null unique,
  avatar_url    text default '',
  car_model     text not null,
  car_number    text not null unique,
  car_photo_url text default '',
  driver_license_verified boolean default false,
  insurance_verified      boolean default false,
  rating          numeric(3,2) default 5.0,
  trips_count     integer default 0,
  experience_years        integer,
  car_manufactured_year   integer,
  car_imported_year       integer,
  created_at    timestamptz default now()
);

-- ── Trips (жолоочийн зарласан аяллууд) ──────────────────────
create table public.trips (
  id              uuid default uuid_generate_v4() primary key,
  driver_id       uuid references public.drivers(id) on delete cascade not null,
  driver_name     text not null,
  driver_phone    text not null,
  driver_avatar   text default '',
  car_model       text not null,
  car_number      text not null,
  car_photo       text default '',
  departure       text not null,
  destination     text not null,
  departure_time  timestamptz not null,
  price_per_seat  integer not null,
  total_seats     integer not null,
  available_seats integer not null,
  description     text default '',
  insurance_included      boolean default false,
  insurance_package_name  text default '',
  stops           text[] default '{}',
  status          text default 'ACTIVE' check (status in ('ACTIVE','COMPLETED','CANCELLED')),
  accepts_deliveries      boolean default false,
  driver_experience_years integer,
  car_manufactured_year   integer,
  car_imported_year       integer,
  passenger_ids   text[] default '{}',
  created_at      timestamptz default now()
);

-- ── Passenger Requests (зорчигчийн зарууд) ──────────────────
create table public.passenger_requests (
  id              uuid default uuid_generate_v4() primary key,
  passenger_name  text not null,
  passenger_phone text not null,
  passenger_avatar text default '',
  departure       text not null,
  destination     text not null,
  preferred_date  text not null,
  seats_needed    integer not null default 1,
  max_price_per_seat integer,
  description     text not null,
  dropoff_address text default '',
  return_address  text default '',
  matched_trip_id uuid references public.trips(id),
  created_at      timestamptz default now()
);

-- ── Bookings (захиалгууд) ─────────────────────────────────────
create table public.bookings (
  id              uuid default uuid_generate_v4() primary key,
  trip_id         uuid references public.trips(id) on delete cascade not null,
  passenger_id    text default '',
  passenger_name  text not null,
  passenger_phone text not null,
  seats_booked    integer not null default 1,
  total_price     integer not null,
  status          text default 'PENDING' check (status in ('PENDING','CONFIRMED','CANCELLED')),
  insurance_selected      boolean default false,
  selected_seats_list     integer[] default '{}',
  doorstep_delivery_selected boolean default false,
  is_checked_in   boolean default false,
  dropoff_address text default '',
  return_address  text default '',
  booking_time    timestamptz default now()
);

-- ── Package Deliveries (дайвар ачаа) ─────────────────────────
create table public.package_deliveries (
  id              uuid default uuid_generate_v4() primary key,
  sender_name     text not null,
  sender_phone    text not null,
  sender_avatar   text default '',
  departure       text not null,
  destination     text not null,
  package_size    text not null check (package_size in ('SMALL','MEDIUM','LARGE')),
  doorstep_delivery boolean default false,
  target_price    integer not null,
  description     text not null,
  trip_id         uuid references public.trips(id),
  status          text default 'ACTIVE' check (status in ('ACTIVE','ASSIGNED','DELIVERED')),
  receiver_name   text default '',
  receiver_phone  text default '',
  return_address  text default '',
  created_at      timestamptz default now()
);

-- ── Row Level Security ────────────────────────────────────────
alter table public.drivers           enable row level security;
alter table public.trips             enable row level security;
alter table public.passenger_requests enable row level security;
alter table public.bookings          enable row level security;
alter table public.package_deliveries enable row level security;

-- Бүгд унших боломжтой
create policy "public_read_trips"      on public.trips             for select using (true);
create policy "public_read_requests"   on public.passenger_requests for select using (true);
create policy "public_read_deliveries" on public.package_deliveries for select using (true);
create policy "public_read_drivers"    on public.drivers            for select using (true);
create policy "public_read_bookings"   on public.bookings           for select using (true);

-- Жолооч өөрийн профайл үүсгэх/засах
create policy "driver_insert_profile"  on public.drivers for insert with check (auth.uid() = id);
create policy "driver_update_profile"  on public.drivers for update using (auth.uid() = id);

-- Жолооч өөрийн аяллыг үүсгэх/засах
create policy "driver_insert_trip"     on public.trips for insert with check (auth.uid() = driver_id);
create policy "driver_update_trip"     on public.trips for update using (auth.uid() = driver_id);

-- Зорчигч (бүртгэлгүй) захиалга, зар, дайвар оруулах
create policy "anon_insert_requests"   on public.passenger_requests for insert with check (true);
create policy "anon_insert_bookings"   on public.bookings            for insert with check (true);
create policy "anon_insert_deliveries" on public.package_deliveries  for insert with check (true);
create policy "anon_update_bookings"   on public.bookings            for update using (true);
create policy "anon_update_deliveries" on public.package_deliveries  for update using (true);
create policy "driver_update_trips_seats" on public.trips for update using (true);

-- ── Atomic seat decrement (race condition-оос хамгаалах) ─────────
-- Хоёр хэрэглэгч зэрэг захиалбал давхар суудал зарагдахаас сэргийлнэ
create or replace function public.decrement_trip_seats(trip_id uuid, seats_count int)
returns boolean
language plpgsql
security definer
as $$
declare
  current_seats int;
begin
  -- Row-level lock: өөр transaction дуустал хүлээнэ
  select available_seats
  into current_seats
  from public.trips
  where id = trip_id
  for update;

  if current_seats is null or current_seats < seats_count then
    return false;  -- Суудал хүрэлцэхгүй
  end if;

  update public.trips
  set available_seats = available_seats - seats_count
  where id = trip_id;

  return true;
end;
$$;

grant execute on function public.decrement_trip_seats(uuid, int) to anon, authenticated;
