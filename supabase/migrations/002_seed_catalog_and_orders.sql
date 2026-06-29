-- Required shipping governorate configuration.
-- Product, collection, image, size, and order data should be added from the admin dashboard.

with seed_shipping (name, price_egp, sort_order) as (
  values
  ('Alexandria', 90, 0),
  ('Aswan', 130, 1),
  ('Asyut', 120, 2),
  ('Beheira', 95, 3),
  ('Beni Suef', 105, 4),
  ('Cairo', 80, 5),
  ('Dakahlia', 95, 6),
  ('Damietta', 100, 7),
  ('Faiyum', 100, 8),
  ('Gharbia', 95, 9),
  ('Giza', 80, 10),
  ('Ismailia', 95, 11),
  ('Kafr El Sheikh', 100, 12),
  ('Luxor', 130, 13),
  ('Matrouh', 130, 14),
  ('Minya', 115, 15),
  ('Monufia', 90, 16),
  ('New Valley', 150, 17),
  ('North Sinai', 140, 18),
  ('Port Said', 100, 19),
  ('Qalyubia', 85, 20),
  ('Qena', 125, 21),
  ('Red Sea', 140, 22),
  ('Sharqia', 90, 23),
  ('Sohag', 125, 24),
  ('South Sinai', 140, 25),
  ('Suez', 95, 26)
)
insert into public.shipping_governorates (name, price_egp, sort_order)
select name, price_egp, sort_order
from seed_shipping
on conflict (name) do update set
  price_egp = excluded.price_egp,
  sort_order = excluded.sort_order,
  is_active = true;
