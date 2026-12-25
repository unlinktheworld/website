create table appointments(
 id uuid primary key default gen_random_uuid(),
 service text not null check(length(service)<=80),
 date date not null check(date>=current_date),
 time text not null check(time in ('10:00','11:30','13:00','14:30','16:00','17:30')),
 name text not null check(length(name) between 2 and 100),
 phone text not null check(length(phone) between 10 and 30),
 email text check(length(email)<=100),
 notes text check(length(notes)<=500),
 status text not null default 'pending' check(status in ('pending','approved','rejected','completed')),
 created_at timestamptz default now());
create unique index one_per_slot on appointments(date,time) where status<>'rejected';
alter table appointments enable row level security;
-- visitors may only create pending requests; they cannot read customer data
create policy visitor_insert on appointments for insert to anon with check(status='pending');
create function taken_slots(d date) returns setof text language sql security definer set search_path=public
as $$ select time from appointments where date=d and status<>'rejected' $$;
