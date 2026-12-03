-- Initial Lazy Boys catalog. Run after schema.sql on a brand-new database.
-- Safe to run again: existing ids are left untouched.

insert into public.catalog_categories (id, label, icon, description, sort_order, active)
values
  ('burger', 'Beef burgers', '🍔', 'Smashed, stacked and seriously saucy.', 0, true),
  ('wrap', 'Wrap', '🌯', 'One wrap. Zero regrets.', 1, true),
  ('fries', 'Fries', '🍟', 'Six crispy personalities. Pick your mood.', 2, true),
  ('addons', 'Add-ons', '＋', 'Small upgrades. Big main-character energy.', 3, true)
on conflict (id) do nothing;

insert into public.catalog_products
  (id, category_id, name, price, description, image, tags, emoji, note, tone, customizable, active, sort_order)
values
  ('classic-smash', 'burger', 'The Classic Smash', 149, 'Single beef smash, cheese, pickles, our secret sauce. The OG that started it all.', '/images/burger-classic.jpg', '["Bestseller"]', '🍔', '', 'mustard', true, true, 0),
  ('double-trouble', 'burger', 'Double Trouble', 229, 'Two smashed patties, double cheese, caramelised onions. Chaos, but the good kind.', '/images/burger-double.jpg', '["Most loved"]', '🍔', '', 'sky', true, true, 1),
  ('smoky-bbq', 'burger', 'Smoky BBQ Bhai', 249, 'Smoky BBQ glaze, crispy onions, jalapeños and a whole lot of attitude.', '/images/burger-bbq.jpg', '["Smoky"]', '🍔', '', 'peach', true, true, 2),
  ('truffle-af', 'burger', 'Truffle AF', 279, 'Truffle mayo, wild mushrooms, Swiss cheese. Fancy without the fuss.', '/images/burger-truffle.jpg', '["Premium"]', '🍔', '', 'lilac', true, true, 3),
  ('firestarter', 'burger', 'Firestarter', 259, 'Peri-peri heat, pepper jack, cooling herby mayo. Eat at your own risk.', '/images/burger-spicy.jpg', '["Spicy"]', '🍔', '', 'mint', true, true, 4),
  ('lazy-kebab-wrap', 'wrap', 'Lazy Kebab Wrap', 189, 'Grilled beef, garlicky mayo, crunchy salad, wrapped warm and ready to go.', '/images/wrap.jpg', '["Only one, but iconic"]', '🌯', '', 'mustard', true, true, 5),
  ('fries-classic', 'fries', 'Classic Salted', 79, 'Golden, crispy, properly salted. The side that never misses.', '/images/fries-classic.jpg', '["OG"]', '🍟', '', 'cream', false, true, 6),
  ('fries-masala', 'fries', 'Masala Madness', 99, 'Tossed in our chaat masala with a squeeze of lime. Addictive, obviously.', '/images/fries-masala.jpg', '["Desi"]', '🍟', '', 'mustard', false, true, 7),
  ('fries-cheesy', 'fries', 'Cheesy Loaded', 139, 'Hot fries under a blanket of cheese sauce and jalapeños.', '/images/fries-loaded.jpg', '["Loaded"]', '🍟', '', 'sky', false, true, 8),
  ('fries-peri', 'fries', 'Peri Peri', 109, 'African bird''s eye chilli, smoky and fiery with a tangy finish.', '/images/fries-spicy.jpg', '["Spicy"]', '🍟', '', 'peach', false, true, 9),
  ('fries-chilli-garlic', 'fries', 'Chilli Garlic', 109, 'Garlic butter, red chilli flakes, parsley. Simple, loud, unforgettable.', '/images/fries-garlic.jpg', '["Fan favourite"]', '🍟', '', 'mint', false, true, 10),
  ('fries-truffle', 'fries', 'Truffle Parmesan', 159, 'Truffle oil, parmesan dust and a little black pepper. Main character fries.', '/images/fries-truffle.jpg', '["Premium"]', '🍟', '', 'lilac', false, true, 11),
  ('extra-patty', 'addons', 'Extra Patty', 89, '', '', '[]', '🥩', 'Because one is never enough.', 'mustard', false, true, 12),
  ('cheese', 'addons', 'Cheese Slice', 39, '', '', '[]', '🧀', 'Melty, gooey, main-character energy.', 'mustard', false, true, 13),
  ('onions', 'addons', 'Caramelised Onions', 29, '', '', '[]', '🧅', 'Sweet, smoky, a little dramatic.', 'mustard', false, true, 14),
  ('jalapenos', 'addons', 'Jalapeños', 29, '', '', '[]', '🌶️', 'For the ones who like it spicy.', 'mustard', false, true, 15)
on conflict (id) do nothing;

insert into public.tax_settings (id, name, rate_percent, enabled, applies_to_delivery)
values (1, 'Sales Tax', 0, false, false)
on conflict (id) do nothing;
