alter type invoice_status rename to invoice_status_old;

create type invoice_status as enum ('draft', 'sent', 'paid');

alter table public.invoices alter column status drop default;

alter table public.invoices
  alter column status type invoice_status
  using status::text::invoice_status;

alter table public.invoices alter column status set default 'draft'::invoice_status;

drop type invoice_status_old;
