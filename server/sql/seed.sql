CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (name, email, password, address, role) VALUES
('System Administrator Account', 'admin@example.com',
  crypt('Admin@123', gen_salt('bf', 10)), 'Head Office, Pune, Maharashtra', 'admin'),
('Rahul Sharma Normal User', 'rahul.user@example.com',
  crypt('User@123', gen_salt('bf', 10)), 'Kothrud, Pune, Maharashtra', 'user'),
('Priya Deshmukh Normal User', 'priya.user@example.com',
  crypt('User@123', gen_salt('bf', 10)), 'Baner, Pune, Maharashtra', 'user'),
('Amit Kulkarni Normal User', 'amit.user@example.com',
  crypt('User@123', gen_salt('bf', 10)), 'Hinjewadi, Pune, Maharashtra', 'user'),
('Sunita Patil Store Owner Pune', 'sunita.owner@example.com',
  crypt('Owner@123', gen_salt('bf', 10)), 'Shivajinagar, Pune, Maharashtra', 'owner'),
('Vikram Joshi Store Owner Mumbai', 'vikram.owner@example.com',
  crypt('Owner@123', gen_salt('bf', 10)), 'Andheri, Mumbai, Maharashtra', 'owner'),
('Meera Kulkarni Store Owner', 'meera.owner@example.com',
  crypt('Owner@123', gen_salt('bf', 10)), 'Camp, Pune, Maharashtra', 'owner');

INSERT INTO stores (name, email, address, owner_id) VALUES
('Fresh Mart Super Store', 'freshmart@example.com', 'FC Road, Pune, Maharashtra',
  (SELECT id FROM users WHERE email = 'sunita.owner@example.com')),
('City Electronics Showroom', 'cityelectronics@example.com', 'Andheri West, Mumbai, Maharashtra',
  (SELECT id FROM users WHERE email = 'vikram.owner@example.com')),
('Daily Needs Grocery Shop', 'dailyneeds@example.com', 'MG Road, Camp, Pune, Maharashtra',
  (SELECT id FROM users WHERE email = 'meera.owner@example.com'));

INSERT INTO ratings (user_id, store_id, rating)
SELECT u.id, s.id, v.rating
FROM (VALUES
  ('rahul.user@example.com', 'freshmart@example.com',       4),
  ('priya.user@example.com', 'freshmart@example.com',       5),
  ('amit.user@example.com',  'freshmart@example.com',       3),
  ('rahul.user@example.com', 'dailyneeds@example.com',      5),
  ('priya.user@example.com', 'dailyneeds@example.com',      3),
  ('rahul.user@example.com', 'cityelectronics@example.com', 3),
  ('amit.user@example.com',  'cityelectronics@example.com', 4)
) AS v(user_email, store_email, rating)
JOIN users  u ON u.email = v.user_email
JOIN stores s ON s.email = v.store_email;
