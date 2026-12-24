-- VELŌ: accounts, orders and deliveries
create schema if not exists app;
revoke all on schema app from public, anon;
grant usage on schema app to authenticated;

create type public.app_role as enum ('customer','seller','rider','admin');
create type public.order_status as enum ('placed','preparing','ready','assigned','out','delivered','cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (length(full_name) <= 80),
  phone text not null default '' check (length(phone) <= 24),
  address text not null default '' check (length(address) <= 200),
  town text not null default '' check (length(town) <= 60),
  role public.app_role not null default 'customer',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
-- the first admin is claimed once, only by a confirmed owner of this address
create table app.first_admin (email text primary key, used_at timestamptz);

create table public.products (
  k text primary key,
  name text not null,
  price numeric(8,2) not null check (price >= 0 and price <= 1000),
  stock int check (stock >= 0),
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null check (length(customer_name) between 1 and 80),
  phone text not null check (length(phone) between 6 and 24),
  address text not null default '' check (length(address) <= 200),
  town text not null default '' check (length(town) <= 60),
  ship text not null check (ship in ('home','pickup')),
  method text not null check (method in ('paystack','cash')),
  note text not null default '' check (length(note) <= 300),
  status public.order_status not null default 'placed',
  paid boolean not null default false,
  paid_at timestamptz,
  pay_ref text unique,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  fee numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  ghs_total numeric(12,2) not null,
  rider_id uuid references public.profiles(id) on delete set null,
  rider_name text, rider_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders(customer_id);
create index on public.orders(rider_id);
create index on public.orders(status, created_at desc);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  k text not null,
  name text not null,
  note text not null default '',
  qty int not null check (qty between 1 and 20),
  price numeric(8,2) not null
);
create index on public.order_items(order_id);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  by_role public.app_role,
  at timestamptz not null default now()
);
create index on public.order_events(order_id);

-- the delivery PIN lives apart so a rider can never read it
create table public.order_pins (order_id uuid primary key references public.orders(id) on delete cascade, pin text not null, tries int not null default 0);

create table public.role_requests (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role public.app_role not null check (role in ('seller','rider')),
  note text not null default '' check (length(note) <= 300),
  status text not null default 'waiting' check (status in ('waiting','approved','declined')),
  created_at timestamptz not null default now()
);

-- who is asking
create function app.my_role() returns public.app_role language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = (select auth.uid()) and active $$;
create function app.is_staff() returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce(app.my_role() in ('seller','admin'), false) $$;

-- every new account starts as a customer
create function app.on_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, full_name) values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), 80)) on conflict (id) do nothing;
  if new.email_confirmed_at is not null then
    update app.first_admin set used_at = now() where email = lower(new.email) and used_at is null;
    if found then update public.profiles set role = 'admin' where id = new.id; end if;
  end if;
  return new;
end $$;
create trigger velo_user after insert or update of email_confirmed_at on auth.users for each row execute function app.on_user();

-- access rules
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.order_pins enable row level security;
alter table public.role_requests enable row level security;
alter table app.first_admin enable row level security;
revoke all on all tables in schema public from anon, authenticated;
revoke all on all tables in schema app from anon, authenticated;

grant select on public.products to anon, authenticated;
grant update (price, stock, visible) on public.products to authenticated;
grant select on public.profiles, public.orders, public.order_items, public.order_events, public.order_pins, public.role_requests to authenticated;
grant update (full_name, phone, address, town) on public.profiles to authenticated;

create policy "anyone sees products" on public.products for select to anon, authenticated using (true);
create policy "staff edit products" on public.products for update to authenticated using ((select app.is_staff())) with check ((select app.is_staff()));
create policy "own profile, or admin" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select app.my_role()) = 'admin');
create policy "edit own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own orders, staff, or the rider on the job" on public.orders for select to authenticated using (
  customer_id = (select auth.uid()) or (select app.is_staff())
  or (rider_id = (select auth.uid()) and (select app.my_role()) = 'rider' and (status in ('assigned','out') or updated_at > now() - interval '1 day')));
create policy "items follow the order" on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id));
create policy "events follow the order" on public.order_events for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id));
create policy "only the customer sees the pin" on public.order_pins for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select auth.uid()) and o.status not in ('delivered','cancelled')));
create policy "own request, or admin" on public.role_requests for select to authenticated using (user_id = (select auth.uid()) or (select app.my_role()) = 'admin');

-- place an order. The browser sends what was chosen; every price is worked out here
create function public.place_order(p_items jsonb, p_ship text, p_method text, p_name text, p_phone text, p_address text, p_town text, p_note text, p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); it jsonb; q int; pr public.products; oid uuid := gen_random_uuid(); cd text; sub numeric := 0; disc numeric := 0; dfee numeric := 0; vpin text; x text; cost numeric; n int; nm text; nt text;
  pairs constant jsonb := '{"pistachio":0.9,"hazelnut":0.8,"almond":0.8,"fig":0.9,"raspberry":0.9,"cranberry":0.8,"orange":0.8,"coconut":0.7,"caramel":0.8,"ginger":0.7,"coffee":0.7,"salt":0.4,"gold":3}';
begin
  if app.my_role() is null then raise exception 'Please sign in first.'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then raise exception 'Your bag is empty.'; end if;
  if p_ship = 'home' and (length(trim(coalesce(p_address,''))) < 3 or length(trim(coalesce(p_town,''))) < 2) then raise exception 'Please add your address and town.'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  if (select count(*) from public.orders where customer_id = me and status not in ('delivered','cancelled')) >= 10 then raise exception 'You already have ten open orders.'; end if;
  cd := 'VEL-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,7));
  insert into public.orders(id,code,customer_id,customer_name,phone,address,town,ship,method,note,subtotal,total,ghs_total)
  values (oid,cd,me,trim(p_name),trim(p_phone),case when p_ship='home' then trim(p_address) else '' end,case when p_ship='home' then trim(p_town) else '' end,p_ship,p_method,trim(coalesce(p_note,'')),0,0,0);
  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'q')::int; if q is null or q not between 1 and 20 then raise exception 'Please choose between 1 and 20 of each.'; end if;
    nt := '';
    if it->>'k' = 'custom-bar' then
      if coalesce(it->>'style','') not in ('square','diamond') or coalesce(it->>'base','') not in ('milk','dark','extra','mocha','white','blond','ruby') or jsonb_typeof(it->'pairings') is distinct from 'array' or jsonb_array_length(it->'pairings') > 3 then raise exception 'That bar recipe is not valid.'; end if;
      cost := case when it->>'style' = 'diamond' then 9 else 6 end;
      for x in select distinct jsonb_array_elements_text(it->'pairings') loop
        if not pairs ? x then raise exception 'That pairing is not available.'; end if; cost := cost + (pairs->>x)::numeric; nt := nt || case when nt='' then '' else ', ' end || x;
      end loop;
      nm := 'Custom bar'; nt := left((it->>'base') || case when it->>'style'='diamond' then ', Reserve' else ', Classic' end || case when nt='' then '' else ': '||nt end || case when coalesce(it->>'name','')='' then '' else '. Wrapper: '||left(it->>'name',12) end, 200);
    else
      select * into pr from public.products where k = it->>'k' for update;
      if not found or not pr.visible then raise exception 'One of your items is no longer sold.'; end if;
      if pr.stock is not null then if pr.stock < q then raise exception '% has only % left.', pr.name, pr.stock; end if; update public.products set stock = stock - q where k = pr.k; end if;
      cost := pr.price; nm := pr.name;
      if pr.k = 'own' then
        if jsonb_typeof(it->'slots') is distinct from 'array' or jsonb_array_length(it->'slots') <> 12 or exists (select 1 from jsonb_array_elements_text(it->'slots') s where s !~ '^[0-7]$') then raise exception 'Please fill all twelve places in the box.'; end if;
        select string_agg(c || ' × ' || (array['Gold Dome','Milk Caramel','Cocoa Truffle','Pistachio Dome','Ruby Heart','Sea Salt Square','Hazelnut Blond','Coconut Snow'])[s::int+1], ', ') into nt from (select s, count(*) c from jsonb_array_elements_text(it->'slots') s group by s order by s) z;
      end if;
      nt := left(nt || case when coalesce(it->>'note','')='' then '' else (case when nt='' then '' else '. ' end) || 'Note: ' || left(it->>'note',160) end, 400);
    end if;
    insert into public.order_items(order_id,k,name,note,qty,price) values (oid, it->>'k', nm, nt, q, cost); sub := sub + cost*q;
  end loop;
  if upper(trim(coalesce(p_code,''))) = 'VELO10' then disc := round(sub*0.1,2); end if;
  if p_ship = 'home' and sub - disc < 75 then dfee := 5; end if;
  update public.orders set subtotal=sub, discount=disc, fee=dfee, total=sub-disc+dfee, ghs_total=round((sub-disc+dfee)*12,2) where id=oid;
  vpin := lpad((('x'||substr(replace(gen_random_uuid()::text,'-',''),1,7))::bit(28)::int % 10000)::text,4,'0');
  insert into public.order_pins(order_id,pin) values (oid,vpin);
  insert into public.order_events(order_id,status,by_role) values (oid,'placed','customer');
  return jsonb_build_object('id',oid,'code',cd);
end $$;

-- jobs waiting for a rider: town only, no name, phone or street until accepted
create function public.rider_jobs() returns table(id uuid, code text, town text, items bigint, method text, paid boolean, ghs_total numeric, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if app.my_role() is distinct from 'rider' then raise exception 'Riders only.'; end if;
  return query select o.id,o.code,o.town,(select sum(i.qty) from public.order_items i where i.order_id=o.id),o.method,o.paid,o.ghs_total,o.created_at from public.orders o where o.ship='home' and o.status='ready' and o.rider_id is null order by o.updated_at limit 50;
end $$;

-- move an order along. Each role may take only its own steps
create function public.move_order(p_order uuid, p_to public.order_status, p_pin text default null) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.app_role := app.my_role(); o public.orders; ok boolean := false; pn public.order_pins; pf public.profiles;
begin
  if r is null then raise exception 'Please sign in first.'; end if;
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'Order not found.'; end if;
  if r in ('seller','admin') then
    ok := (o.status='placed' and p_to='preparing' and (o.method='cash' or o.paid)) or (o.status='preparing' and p_to='ready') or (o.ship='pickup' and o.status='ready' and p_to='delivered') or (p_to='cancelled' and o.status in ('placed','preparing','ready'));
    if o.status='placed' and p_to='preparing' and o.method='paystack' and not o.paid then raise exception 'This order has not been paid yet.'; end if;
  end if;
  if not ok and r='rider' then
    if o.status='ready' and o.ship='home' and o.rider_id is null and p_to='assigned' and o.customer_id is distinct from me then ok := true;
    elsif o.rider_id = me and ((o.status='assigned' and p_to in ('out','ready')) or (o.status='out' and p_to='delivered')) then ok := true; end if;
  end if;
  if not ok and o.customer_id = me and o.status='placed' and p_to='cancelled' and not o.paid then ok := true; end if;
  if not ok then raise exception 'That step is not available for this order.'; end if;
  if p_to='delivered' then
    select * into pn from public.order_pins where order_id=o.id for update;
    if pn.tries >= 8 then raise exception 'Too many wrong PINs. Ask an admin for help.'; end if;
    if pn.pin is distinct from trim(coalesce(p_pin,'')) then update public.order_pins set tries=tries+1 where order_id=o.id; return 'wrong-pin'; end if;
  end if;
  if p_to='assigned' then select * into pf from public.profiles where id=me; update public.orders set rider_id=me, rider_name=pf.full_name, rider_phone=pf.phone where id=o.id; end if;
  if o.status='assigned' and p_to='ready' then update public.orders set rider_id=null, rider_name=null, rider_phone=null where id=o.id; end if;
  if p_to='cancelled' then update public.products p set stock=p.stock+i.q from (select k,sum(qty) q from public.order_items where order_id=o.id group by k) i where p.k=i.k and p.stock is not null; end if;
  update public.orders set status=p_to, updated_at=now(), paid = paid or (p_to='delivered' and method='cash'), paid_at = case when p_to='delivered' and method='cash' and not paid then now() else paid_at end where id=o.id;
  insert into public.order_events(order_id,status,by_role) values (o.id,p_to,r);
  return 'ok';
end $$;

create function public.apply_role(p_role public.app_role, p_note text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if app.my_role() is distinct from 'customer' then raise exception 'Only customers can apply.'; end if;
  if p_role not in ('seller','rider') then raise exception 'You can apply as a seller or a rider.'; end if;
  insert into public.role_requests(user_id,role,note) values (auth.uid(),p_role,left(trim(coalesce(p_note,'')),300)) on conflict (user_id) do update set role=excluded.role, note=excluded.note, status='waiting', created_at=now();
end $$;

create function public.set_role(p_user uuid, p_role public.app_role, p_active boolean default true) returns void language plpgsql security definer set search_path = '' as $$
begin
  if app.my_role() is distinct from 'admin' then raise exception 'Admins only.'; end if;
  if p_user = auth.uid() then raise exception 'You cannot change your own role.'; end if;
  update public.profiles set role=p_role, active=p_active where id=p_user;
  update public.role_requests set status = case when role=p_role then 'approved' else 'declined' end where user_id=p_user and status='waiting';
end $$;

-- called only by the payment function, after Paystack confirms the amount
create function public.mark_paid(p_ref text, p_ghs numeric) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  -- references look like VEL-1A2B3C4.k3j2h1, so the order code is the part before the dot
  update public.orders set paid=true, paid_at=now(), updated_at=now(), pay_ref=p_ref where code=split_part(p_ref,'.',1) and ghs_total=p_ghs and method='paystack' and not paid;
  return exists (select 1 from public.orders where code=split_part(p_ref,'.',1) and paid);
end $$;

revoke all on all functions in schema app from public, anon;
grant execute on function app.my_role(), app.is_staff() to authenticated;
revoke all on function public.place_order(jsonb,text,text,text,text,text,text,text,text), public.rider_jobs(), public.move_order(uuid,public.order_status,text), public.apply_role(public.app_role,text), public.set_role(uuid,public.app_role,boolean), public.mark_paid(text,numeric) from public, anon, authenticated;
grant execute on function public.place_order(jsonb,text,text,text,text,text,text,text,text), public.rider_jobs(), public.move_order(uuid,public.order_status,text), public.apply_role(public.app_role,text), public.set_role(uuid,public.app_role,boolean) to authenticated;
grant execute on function public.mark_paid(text,numeric) to service_role;
grant select, update on public.orders to service_role;

-- the first admin is added by hand: insert into app.first_admin(email) values ('you@example.com');
insert into public.products(k,name,price) values
('milk','VELŌ Milk',4.5),
('dark','VELŌ Dark',4.8),
('white','VELŌ White',4.5),
('extra','VELŌ Extra Dark',5),
('blond','VELŌ Blond',4.9),
('mocha','VELŌ Mocha',4.9),
('pairings','VELŌ Pairings',6.5),
('crunch','VELŌ Crunch',5.2),
('melt','VELŌ Melt',5.2),
('berry','VELŌ Berry Dark',5.8),
('orange','VELŌ Orange & Almond',5.6),
('coco','VELŌ Coconut',5.6),
('caramel','VELŌ Salted Caramel',5.8),
('rdark','VELŌ Reserve Dark',8.5),
('rmilk','VELŌ Reserve Milk',8.2),
('rruby','VELŌ Reserve Ruby',9),
('rpist','VELŌ Reserve Pistachio',10),
('rgold','VELŌ Reserve Gold',12),
('gift','VELŌ Moments',18),
('duo','VELŌ Duo',9),
('tasting','VELŌ Tasting Set',19),
('trio','VELŌ Reserve Trio',29),
('grand','VELŌ Grand Box',34),
('own','Build Your Own Box',22);
