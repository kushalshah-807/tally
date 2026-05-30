create extension if not exists "pgcrypto";

create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  email       text,
  company     text,
  created_at  timestamptz not null default now()
);

create type invoice_status as enum ('draft', 'sent', 'paid');

create table if not exists public.invoices (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  client_id   uuid not null references public.clients (id) on delete restrict,
  number      text not null,
  status      invoice_status not null default 'draft',
  issue_date  date not null default current_date,
  due_date    date not null,
  notes       text,
  created_at  timestamptz not null default now(),
  unique (user_id, number)
);

create table if not exists public.line_items (
  id          uuid primary key default gen_random_uuid(),
  invoice_id  uuid not null references public.invoices (id) on delete cascade,
  description text not null,
  quantity    numeric(12, 2) not null check (quantity > 0),
  unit_price  integer not null check (unit_price >= 0)
);

create index if not exists idx_invoices_user        on public.invoices (user_id);
create index if not exists idx_invoices_client      on public.invoices (client_id);
create index if not exists idx_line_items_invoice   on public.line_items (invoice_id);
create index if not exists idx_clients_user         on public.clients (user_id);

create index if not exists idx_invoices_user_status on public.invoices (user_id, status);
create index if not exists idx_invoices_user_date   on public.invoices (user_id, issue_date desc);
create index if not exists idx_invoices_overdue     on public.invoices (user_id, due_date) where status = 'sent';

alter table public.clients     enable row level security;
alter table public.invoices    enable row level security;
alter table public.line_items  enable row level security;

create policy "own clients" on public.clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own invoices" on public.invoices
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own line items" on public.line_items
  for all using (
    exists (
      select 1 from public.invoices i
      where i.id = line_items.invoice_id and i.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.invoices i
      where i.id = line_items.invoice_id and i.user_id = auth.uid()
    )
  );