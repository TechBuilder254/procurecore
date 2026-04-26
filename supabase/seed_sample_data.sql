-- Optional seed for empty projects (run in Supabase SQL editor or via MCP).
-- Adjust profile selection if you have multiple tenants.

with p as (select id as requester from public.profiles order by created_at limit 1)
insert into public.suppliers (name, rating, contact_email, created_by)
select 'Acme Industrial', 4.5, 'orders@acme.test', p.requester from p
where (select count(*) from public.suppliers) = 0;

insert into public.inventory_items (name, sku, quantity, low_stock_threshold)
select * from (values
  ('Laptops (15" fleet)', 'SKU-LAP-01', 4, 10),
  ('Office chairs', 'SKU-CHR-02', 22, 5),
  ('Network switch 24p', 'SKU-NET-03', 2, 3)
) v(name, sku, quantity, low_stock_threshold)
where (select count(*) from public.inventory_items) = 0;

with
  p as (select id as requester from public.profiles order by created_at limit 1),
  s as (select id as sid from public.suppliers order by created_at nulls last limit 1)
insert into public.procurements (item, quantity, estimated_price, supplier_id, description, status, requester_id)
select 'Docking stations', 10, 120.00, s.sid, 'USB-C universal docks for new hires', 'pending', p.requester
from p, s
where (select count(*) from public.procurements) = 0;

with p as (select id as requester from public.profiles order by created_at limit 1)
insert into public.notifications (user_id, title, body)
select p.requester, 'Welcome to Procurement Portal', 'Create a request or check inventory to get started.'
from p
where (select count(*) from public.notifications) = 0;
