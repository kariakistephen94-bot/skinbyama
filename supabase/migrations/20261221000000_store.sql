-- Skin by Ama — store schema.
--
-- Catalogue (categories, products, variants, bundles, store settings) is publicly readable
-- so the storefront can render it. Everything else (orders, customers, messages, subscribers)
-- is private: the storefront writes it through server routes using the service role, and
-- signed-in admins (rows in admin_users) read and manage it through row level security.

-- ── Helpers ──────────────────────────────────────────────────────────────
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Catalogue ────────────────────────────────────────────────────────────
create table public.categories (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  tone text not null default '',
  form text not null default 'jar',
  position int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.products (
  id text primary key default ('p-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(name) between 1 and 120),
  category text not null references public.categories (slug) on update cascade,
  summary text not null default '',
  description text not null default '',
  form text not null default 'jar' check (form in ('pump', 'jar', 'bar', 'tub', 'flacon', 'stick', 'mist', 'tube')),
  color text not null default '#e9cfa6',
  accent text not null default '#3b2410',
  images text[] not null default '{}',
  ingredients text[],
  how_to_use text,
  scent_notes text[],
  tags text[] not null default '{}' check (tags <@ array['bestseller', 'new', 'featured']::text[]),
  in_stock boolean not null default true,
  -- Hidden products stay in the dashboard but are not shown or sold in the shop.
  published boolean not null default true,
  position int not null default 0,
  created_at date not null default current_date,
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category);

create table public.variants (
  product_id text not null references public.products (id) on delete cascade on update cascade,
  id text not null,
  label text not null,
  price int not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  position int not null default 0,
  primary key (product_id, id)
);

create table public.bundles (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  price int not null check (price >= 0),
  published boolean not null default true,
  position int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.bundle_items (
  bundle_id text not null references public.bundles (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade on update cascade,
  position int not null default 0,
  primary key (bundle_id, product_id)
);

-- One row holding the editable parts of the brand: contact details and delivery fees.
create table public.store_settings (
  id int primary key default 1 check (id = 1),
  brand jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.store_settings (id) values (1);

-- ── Customers & orders ───────────────────────────────────────────────────
create type public.order_status as enum ('pending_payment', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  phone text not null default '',
  city text not null default '',
  state text not null default '',
  zone text not null default 'lagos' check (zone in ('lagos', 'outside')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index customers_email_idx on public.customers (lower(email));

create table public.orders (
  ref text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status public.order_status not null default 'pending_payment',
  customer_id uuid references public.customers (id) on delete set null,
  email text not null,
  phone text not null,
  first_name text not null,
  last_name text not null,
  address text not null,
  city text not null,
  state text not null,
  notes text not null default '',
  zone text not null check (zone in ('lagos', 'outside')),
  subtotal int not null check (subtotal >= 0),
  shipping int not null check (shipping >= 0),
  total int not null check (total >= 0),
  -- Card, Bank transfer, USSD… set when the payment is confirmed.
  payment_method text,
  paystack_reference text,
  paid_at timestamptz,
  -- True while the order's units are taken out of stock (paid and not cancelled/refunded).
  stock_applied boolean not null default false
);
create index orders_created_idx on public.orders (created_at desc);
create index orders_customer_idx on public.orders (customer_id);
create index orders_status_idx on public.orders (status);

create table public.order_lines (
  id bigint generated always as identity primary key,
  order_ref text not null references public.orders (ref) on delete cascade,
  product_id text not null,
  variant_id text not null,
  name text not null,
  variant_label text not null,
  category text not null default '',
  quantity int not null check (quantity > 0),
  unit_price int not null check (unit_price >= 0),
  total int not null check (total >= 0)
);
create index order_lines_order_idx on public.order_lines (order_ref);

-- ── Inbox ────────────────────────────────────────────────────────────────
create table public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  message text not null,
  product text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ── updated_at triggers ──────────────────────────────────────────────────
create trigger categories_touch before update on public.categories for each row execute function public.touch_updated_at();
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
create trigger bundles_touch before update on public.bundles for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.store_settings for each row execute function public.touch_updated_at();
create trigger customers_touch before update on public.customers for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

-- ── Row level security ───────────────────────────────────────────────────
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.store_settings enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_lines enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

create policy "admins see admins" on public.admin_users for select to authenticated using ((select public.is_admin()));

-- Public catalogue reads (hidden products and bundles only for admins).
create policy "catalogue: read categories" on public.categories for select to anon, authenticated using (true);
create policy "catalogue: read products" on public.products for select to anon, authenticated using (published or (select public.is_admin()));
create policy "catalogue: read variants" on public.variants for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and (p.published or (select public.is_admin()))));
create policy "catalogue: read bundles" on public.bundles for select to anon, authenticated using (published or (select public.is_admin()));
create policy "catalogue: read bundle items" on public.bundle_items for select to anon, authenticated using (true);
create policy "catalogue: read settings" on public.store_settings for select to anon, authenticated using (true);

-- Admins manage everything.
create policy "admins write categories" on public.categories for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins write products" on public.products for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins write variants" on public.variants for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins write bundles" on public.bundles for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins write bundle items" on public.bundle_items for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins write settings" on public.store_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage customers" on public.customers for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage orders" on public.orders for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage order lines" on public.order_lines for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage subscribers" on public.newsletter_subscribers for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage messages" on public.contact_messages for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ── Stock ────────────────────────────────────────────────────────────────
-- direction -1 takes an order's units out of stock, +1 puts them back.
-- A set (bundle) line counts as one of each product in the set, in its first size.
create or replace function public.apply_order_stock(p_ref text, p_direction int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  with lines as (
    select product_id, variant_id, sum(quantity)::int as qty
      from public.order_lines
     where order_ref = p_ref
     group by product_id, variant_id
  ), expanded as (
    select product_id, variant_id, qty from lines
    union all
    select bi.product_id,
           (select v.id from public.variants v where v.product_id = bi.product_id order by v.position, v.id limit 1),
           l.qty
      from lines l
      join public.bundle_items bi on bi.bundle_id = l.product_id
  ), totals as (
    select product_id, variant_id, sum(qty)::int as qty from expanded where variant_id is not null group by product_id, variant_id
  )
  update public.variants v
     set stock = greatest(0, v.stock + p_direction * t.qty)
    from totals t
   where v.product_id = t.product_id and v.id = t.variant_id;
  update public.orders set stock_applied = (p_direction < 0) where ref = p_ref;
end;
$$;

-- ── Orders: create (storefront server only) ──────────────────────────────
create or replace function public.create_order(p_order jsonb, p_lines jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer uuid;
begin
  insert into public.customers (email, first_name, last_name, phone, city, state, zone)
  values (
    lower(p_order->>'email'), p_order->>'first_name', p_order->>'last_name', p_order->>'phone',
    p_order->>'city', p_order->>'state', p_order->>'zone'
  )
  on conflict (lower(email)) do update
    set first_name = excluded.first_name, last_name = excluded.last_name, phone = excluded.phone,
        city = excluded.city, state = excluded.state, zone = excluded.zone
  returning id into v_customer;

  insert into public.orders (ref, customer_id, email, phone, first_name, last_name, address, city, state, notes, zone, subtotal, shipping, total)
  values (
    p_order->>'ref', v_customer, lower(p_order->>'email'), p_order->>'phone', p_order->>'first_name', p_order->>'last_name',
    p_order->>'address', p_order->>'city', p_order->>'state', coalesce(p_order->>'notes', ''), p_order->>'zone',
    (p_order->>'subtotal')::int, (p_order->>'shipping')::int, (p_order->>'total')::int
  );

  insert into public.order_lines (order_ref, product_id, variant_id, name, variant_label, category, quantity, unit_price, total)
  select p_order->>'ref', l->>'product_id', l->>'variant_id', l->>'name', l->>'variant_label', coalesce(l->>'category', ''),
         (l->>'quantity')::int, (l->>'unit_price')::int, (l->>'total')::int
    from jsonb_array_elements(p_lines) l;

  return p_order->>'ref';
end;
$$;

-- ── Orders: confirm a Paystack payment (storefront server only) ──────────
-- Idempotent: an order already past pending_payment is left as it is.
create or replace function public.apply_payment(p_ref text, p_amount_kobo bigint, p_channel text, p_paid_at timestamptz, p_reference text)
returns public.order_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  select * into o from public.orders where ref = p_ref for update;
  if not found then
    raise exception 'order % not found', p_ref using errcode = 'P0002';
  end if;
  if o.status <> 'pending_payment' then
    return o.status;
  end if;
  if p_amount_kobo <> o.total::bigint * 100 then
    raise exception 'amount mismatch for order %', p_ref using errcode = '22023';
  end if;
  update public.orders
     set status = 'processing',
         paid_at = coalesce(p_paid_at, now()),
         paystack_reference = p_reference,
         payment_method = case lower(coalesce(p_channel, ''))
           when 'card' then 'Card'
           when 'bank' then 'Bank transfer'
           when 'bank_transfer' then 'Bank transfer'
           when 'ussd' then 'USSD'
           when '' then null
           else initcap(replace(p_channel, '_', ' '))
         end
   where ref = p_ref;
  if not o.stock_applied then
    perform public.apply_order_stock(p_ref, -1);
  end if;
  return 'processing';
end;
$$;

-- ── Orders: status changes from the dashboard (admins only) ──────────────
create or replace function public.set_order_status(p_ref text, p_status public.order_status)
returns public.order_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select * into o from public.orders where ref = p_ref for update;
  if not found then
    raise exception 'order % not found', p_ref using errcode = 'P0002';
  end if;
  if p_status in ('processing', 'shipped', 'delivered') and not o.stock_applied then
    perform public.apply_order_stock(p_ref, -1);
  elsif p_status in ('pending_payment', 'cancelled', 'refunded') and o.stock_applied then
    perform public.apply_order_stock(p_ref, 1);
  end if;
  update public.orders
     set status = p_status,
         paid_at = case when o.status = 'pending_payment' and p_status in ('processing', 'shipped', 'delivered') then coalesce(o.paid_at, now()) else o.paid_at end,
         payment_method = case when o.status = 'pending_payment' and p_status = 'processing' then coalesce(o.payment_method, 'Marked paid') else o.payment_method end
   where ref = p_ref;
  return p_status;
end;
$$;

-- ── Stock adjustments from the dashboard (admins only) ───────────────────
create or replace function public.adjust_stock(p_product text, p_variant text, p_delta int)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_stock int;
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  update public.variants
     set stock = greatest(0, stock + p_delta)
   where product_id = p_product and id = p_variant
  returning stock into v_stock;
  if not found then
    raise exception 'variant not found' using errcode = 'P0002';
  end if;
  return v_stock;
end;
$$;

-- Functions are not callable by the public API roles unless granted below.
revoke execute on function public.apply_order_stock(text, int) from public, anon, authenticated;
revoke execute on function public.create_order(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.apply_payment(text, bigint, text, timestamptz, text) from public, anon, authenticated;
revoke execute on function public.set_order_status(text, public.order_status) from public, anon;
revoke execute on function public.adjust_stock(text, text, int) from public, anon;
grant execute on function public.create_order(jsonb, jsonb) to service_role;
grant execute on function public.apply_payment(text, bigint, text, timestamptz, text) to service_role;
grant execute on function public.apply_order_stock(text, int) to service_role;
grant execute on function public.set_order_status(text, public.order_status) to authenticated, service_role;
grant execute on function public.adjust_stock(text, text, int) to authenticated, service_role;

-- ── Product photos ───────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do nothing;

create policy "product images: public read" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
create policy "product images: admins upload" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "product images: admins update" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "product images: admins delete" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
