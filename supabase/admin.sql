-- Run once, after schema.sql
create table admins(user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
create function is_admin() returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;

create table services(id uuid primary key default gen_random_uuid(), name text not null unique check(length(name) between 2 and 80),
 text text not null default '', duration text not null default '[Duration]', price text not null default '[Price]',
 active boolean not null default true, created_at timestamptz default now());
insert into services(name) values('Hair Styling'),('Haircut & Blow Dry'),('Hair Coloring'),('Balayage & Highlights'),('Bridal Hair'),
('Professional Makeup'),('Bridal Makeup'),('Hair Treatments'),('Special Occasion Styling');
create table settings(id int primary key default 1 check(id=1), slots text[] not null, closed int[] not null, hours text not null);
insert into settings values(1,'{10:00,11:30,13:00,14:30,16:00,17:30}','{0}','[Opening hours]');

alter table services enable row level security;
alter table settings enable row level security;
create policy read_services on services for select using(active or is_admin());
create policy admin_services on services for all to authenticated using(is_admin()) with check(is_admin());
create policy read_settings on settings for select using(true);
create policy admin_settings on settings for update to authenticated using(is_admin()) with check(is_admin());
create policy admin_appointments on appointments for all to authenticated using(is_admin()) with check(is_admin());

-- old checks blocked updating past bookings and fixed the time slots
alter table appointments drop constraint appointments_date_check, drop constraint appointments_time_check;
create function check_booking() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if is_admin() then return new; end if;
 if (new.date+new.time::time) <= (now() at time zone 'Europe/Istanbul')
  or not exists(select 1 from settings where new.time=any(slots) and not extract(dow from new.date)::int=any(closed))
  or not exists(select 1 from services where name=new.service and active)
 then raise exception 'unavailable'; end if;
 return new;
end $$;
create trigger check_booking before insert on appointments for each row execute function check_booking();
