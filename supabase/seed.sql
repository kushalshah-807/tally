do $$
declare
  uid uuid := (select id from auth.users order by created_at limit 1);
  c_avery uuid := gen_random_uuid();
  c_north uuid := gen_random_uuid();
  c_meridian uuid := gen_random_uuid();
  c_harbor uuid := gen_random_uuid();
  inv uuid;
begin
  if uid is null then
    raise exception 'No user found. Sign up first, then run this seed.';
  end if;

  insert into public.clients (id, user_id, name, email, company) values
    (c_avery,    uid, 'Jordan Avery',  'jordan@averystudio.com', 'Avery Studio'),
    (c_north,    uid, 'Priya Nair',    'priya@northlight.io',    'Northlight'),
    (c_meridian, uid, 'Sam Okafor',    'sam@meridian.co',        'Meridian Co'),
    (c_harbor,   uid, 'Lena Brandt',   'lena@harbor.design',     'Harbor Design');

  inv := gen_random_uuid();
  insert into public.invoices (id, user_id, client_id, number, status, issue_date, due_date, notes)
    values (inv, uid, c_avery, 'INV-0001', 'paid',
            (current_date - interval '38 days')::date,
            (current_date - interval '24 days')::date,
            'Thanks for the quick turnaround.');
  insert into public.line_items (invoice_id, description, quantity, unit_price) values
    (inv, 'Brand identity - discovery', 1, 180000),
    (inv, 'Logo suite',                 1, 240000);

  inv := gen_random_uuid();
  insert into public.invoices (id, user_id, client_id, number, status, issue_date, due_date, notes)
    values (inv, uid, c_north, 'INV-0002', 'sent',
            (current_date - interval '6 days')::date,
            (current_date + interval '8 days')::date, null);
  insert into public.line_items (invoice_id, description, quantity, unit_price) values
    (inv, 'Website design - 5 pages', 5, 60000),
    (inv, 'Responsive build',         1, 320000);

  inv := gen_random_uuid();
  insert into public.invoices (id, user_id, client_id, number, status, issue_date, due_date, notes)
    values (inv, uid, c_meridian, 'INV-0003', 'sent',
            (current_date - interval '40 days')::date,
            (current_date - interval '12 days')::date,
            'Second reminder sent.');
  insert into public.line_items (invoice_id, description, quantity, unit_price) values
    (inv, 'Consulting - October',  12, 15000),
    (inv, 'Workshop facilitation',  1, 90000);

  inv := gen_random_uuid();
  insert into public.invoices (id, user_id, client_id, number, status, issue_date, due_date, notes)
    values (inv, uid, c_harbor, 'INV-0004', 'paid',
            (current_date - interval '9 days')::date,
            (current_date + interval '5 days')::date, null);
  insert into public.line_items (invoice_id, description, quantity, unit_price) values
    (inv, 'Design system audit', 1, 280000);

  inv := gen_random_uuid();
  insert into public.invoices (id, user_id, client_id, number, status, issue_date, due_date, notes)
    values (inv, uid, c_avery, 'INV-0005', 'draft',
            current_date, (current_date + interval '14 days')::date,
            'Pending scope confirmation.');
  insert into public.line_items (invoice_id, description, quantity, unit_price) values
    (inv, 'Q3 retainer', 1, 450000);
end $$;

