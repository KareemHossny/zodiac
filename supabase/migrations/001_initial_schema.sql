-- Zodiac production schema for Supabase/Postgres.
-- Apply with: supabase db push

create extension if not exists "pgcrypto";

do $$ begin
  create type public.product_category as enum ('shirts', 'sweatshirts', 'jeans', 'sweatpants');
exception when duplicate_object then null;
end $$;

alter type public.product_category add value if not exists 'sweatshirts';
alter type public.product_category add value if not exists 'jeans';
alter type public.product_category add value if not exists 'sweatpants';

do $$ begin
  create type public.order_status as enum ('pending', 'processing', 'shipped', 'delivered', 'cancelled');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.user_role as enum ('customer', 'admin');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  name text not null,
  slug text not null unique,
  price_egp integer not null check (price_egp >= 0),
  category public.product_category not null,
  description text not null default '',
  is_new boolean not null default false,
  is_trending boolean not null default false,
  is_active boolean not null default true,
  collection_id uuid references public.collections(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, sort_order)
);

create table if not exists public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  stock integer not null default 0 check (stock >= 0),
  sort_order integer not null default 0,
  unique (product_id, size)
);

alter table public.product_sizes
add column if not exists stock integer not null default 0 check (stock >= 0);

create table if not exists public.shipping_governorates (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  price_egp integer not null default 0 check (price_egp >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null default '',
  shipping_city text not null,
  shipping_postal_code text,
  subtotal_egp integer not null check (subtotal_egp >= 0),
  shipping_egp integer not null default 90 check (shipping_egp >= 0),
  total_egp integer not null check (total_egp >= 0),
  status public.order_status not null default 'pending',
  payment_method text not null default 'Cash on Delivery',
  payment_status text not null default 'unpaid',
  placed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  size text,
  quantity integer not null check (quantity > 0),
  unit_price_egp integer not null check (unit_price_egp >= 0),
  line_total_egp integer generated always as (quantity * unit_price_egp) stored
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category) where is_active = true;
create index if not exists idx_products_collection on public.products(collection_id) where is_active = true;
create index if not exists idx_products_flags on public.products(is_new, is_trending) where is_active = true;
create index if not exists idx_products_search on public.products using gin (to_tsvector('simple', name || ' ' || description));
create index if not exists idx_product_sizes_product on public.product_sizes(product_id);
create index if not exists idx_shipping_governorates_active on public.shipping_governorates(is_active, sort_order);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_customer_email on public.orders(customer_email);
create index if not exists idx_orders_placed_at on public.orders(placed_at desc);
create index if not exists idx_order_items_order on public.order_items(order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_collections_updated_at on public.collections;
create trigger set_collections_updated_at before update on public.collections
for each row execute function public.set_updated_at();

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists set_shipping_governorates_updated_at on public.shipping_governorates;
create trigger set_shipping_governorates_updated_at before update on public.shipping_governorates
for each row execute function public.set_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.set_order_status(p_order_id uuid, p_status public.order_status)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  if not public.is_admin() then
    raise exception 'Only admins can change order status';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.status = p_status then
    return v_order;
  end if;

  update public.orders
  set status = p_status
  where id = p_order_id
  returning * into v_order;

  insert into public.audit_events (actor_id, entity_type, entity_id, action, after_data)
  values (auth.uid(), 'order', p_order_id, 'status_changed', to_jsonb(v_order));

  return v_order;
end;
$$;

create or replace function public.create_checkout_order(
  p_order_number text,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_shipping_address text,
  p_shipping_city text,
  p_shipping_postal_code text,
  p_payment_method text,
  p_items jsonb
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shipping integer;
  v_subtotal integer := 0;
  v_total integer;
  v_order public.orders;
  v_item record;
  v_product record;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must include at least one item';
  end if;

  select price_egp into v_shipping
  from public.shipping_governorates
  where name = p_shipping_city and is_active = true;

  if not found then
    raise exception 'Selected governorate is not available for shipping';
  end if;

  for v_item in
    select
      product_id::uuid as product_id,
      size::text as size,
      sum(quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id text, size text, quantity integer)
    group by product_id, size
  loop
    if v_item.quantity <= 0 then
      raise exception 'Invalid item quantity';
    end if;

    select p.name, p.price_egp, ps.id as product_size_id, ps.stock
    into v_product
    from public.products p
    join public.product_sizes ps on ps.product_id = p.id and ps.size = v_item.size
    where p.id = v_item.product_id and p.is_active = true
    for update of ps;

    if not found then
      raise exception 'One or more products are unavailable';
    end if;

    if v_product.stock < v_item.quantity then
      raise exception 'Only % item(s) left for % size %', v_product.stock, v_product.name, v_item.size;
    end if;

    update public.product_sizes
    set stock = stock - v_item.quantity
    where id = v_product.product_size_id;

    v_subtotal := v_subtotal + (v_product.price_egp * v_item.quantity);
  end loop;

  v_total := v_subtotal + v_shipping;

  insert into public.orders (
    order_number,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    shipping_city,
    shipping_postal_code,
    subtotal_egp,
    shipping_egp,
    total_egp,
    status,
    payment_method,
    payment_status
  )
  values (
    p_order_number,
    p_customer_name,
    p_customer_email,
    p_customer_phone,
    p_shipping_address,
    p_shipping_city,
    p_shipping_postal_code,
    v_subtotal,
    v_shipping,
    v_total,
    'pending',
    p_payment_method,
    'unpaid'
  )
  returning * into v_order;

  for v_item in
    select
      product_id::uuid as product_id,
      size::text as size,
      sum(quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_id text, size text, quantity integer)
    group by product_id, size
  loop
    select name, price_egp
    into v_product
    from public.products
    where id = v_item.product_id;

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      size,
      quantity,
      unit_price_egp
    )
    values (
      v_order.id,
      v_item.product_id,
      v_product.name,
      v_item.size,
      v_item.quantity,
      v_product.price_egp
    );
  end loop;

  return v_order;
end;
$$;

alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_sizes enable row level security;
alter table public.shipping_governorates enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.audit_events enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles
for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles update own or admin" on public.profiles;
create policy "profiles update own or admin" on public.profiles
for update using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

drop policy if exists "catalog public read collections" on public.collections;
create policy "catalog public read collections" on public.collections
for select using (is_active = true or public.is_admin());

drop policy if exists "catalog public read products" on public.products;
create policy "catalog public read products" on public.products
for select using (is_active = true or public.is_admin());

drop policy if exists "catalog public read images" on public.product_images;
create policy "catalog public read images" on public.product_images
for select using (exists (select 1 from public.products p where p.id = product_id and (p.is_active = true or public.is_admin())));

drop policy if exists "catalog public read sizes" on public.product_sizes;
create policy "catalog public read sizes" on public.product_sizes
for select using (exists (select 1 from public.products p where p.id = product_id and (p.is_active = true or public.is_admin())));

drop policy if exists "catalog public read shipping governorates" on public.shipping_governorates;
create policy "catalog public read shipping governorates" on public.shipping_governorates
for select using (is_active = true or public.is_admin());

drop policy if exists "admin write collections" on public.collections;
create policy "admin write collections" on public.collections for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write images" on public.product_images;
create policy "admin write images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write sizes" on public.product_sizes;
create policy "admin write sizes" on public.product_sizes for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write shipping governorates" on public.shipping_governorates;
create policy "admin write shipping governorates" on public.shipping_governorates for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "orders read own or admin" on public.orders;
create policy "orders read own or admin" on public.orders
for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders create own" on public.orders;
create policy "orders create own" on public.orders
for insert with check (user_id is null or user_id = auth.uid());

drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders
for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order items read own or admin" on public.order_items;
create policy "order items read own or admin" on public.order_items
for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "order items create with order" on public.order_items;
create policy "order items create with order" on public.order_items
for insert with check (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id is null or o.user_id = auth.uid())
  )
);

drop policy if exists "audit admin read" on public.audit_events;
create policy "audit admin read" on public.audit_events
for select using (public.is_admin());

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read" on storage.objects
for select using (bucket_id = 'product-images');

drop policy if exists "product images admin write" on storage.objects;
create policy "product images admin write" on storage.objects
for all using (bucket_id = 'product-images' and public.is_admin())
with check (bucket_id = 'product-images' and public.is_admin());
