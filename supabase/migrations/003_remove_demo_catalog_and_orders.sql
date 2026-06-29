-- Cleanup for earlier demo seed data.
-- Safe to run before adding your real catalog.

delete from public.order_items
where order_id in (
  select id from public.orders
  where order_number in ('ORD-0041', 'ORD-0040', 'ORD-0039', 'ORD-0038', 'ORD-0037', 'ORD-0036', 'ORD-0035')
);

delete from public.orders
where order_number in ('ORD-0041', 'ORD-0040', 'ORD-0039', 'ORD-0038', 'ORD-0037', 'ORD-0036', 'ORD-0035');

delete from public.products
where legacy_id in ('prod_1', 'prod_2', 'prod_3', 'prod_4', 'prod_5', 'prod_6', 'prod_7', 'prod_8');

delete from public.collections c
where c.slug in ('summer-essentials', 'core-basics', 'the-layered-edit')
  and not exists (
    select 1
    from public.products p
    where p.collection_id = c.id
  );
