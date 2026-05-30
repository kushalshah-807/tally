create or replace function public.get_dashboard_metrics()
returns json
language sql
stable
security invoker
as $$
  with totals as (
    select
      i.status,
      i.issue_date,
      i.due_date,
      coalesce(sum(li.quantity * li.unit_price), 0)::bigint as amount
    from public.invoices i
    left join public.line_items li on li.invoice_id = i.id
    group by i.id, i.status, i.issue_date, i.due_date
  )
  select json_build_object(
    'outstanding',    coalesce(sum(amount) filter (where status = 'sent'), 0),
    'paidThisMonth',  coalesce(sum(amount) filter (
                        where status = 'paid'
                        and date_trunc('month', issue_date) = date_trunc('month', current_date)
                      ), 0),
    'overdueAmount',  coalesce(sum(amount) filter (where status = 'sent' and due_date < current_date), 0),
    'overdueCount',   count(*) filter (where status = 'sent' and due_date < current_date),
    'draftCount',     count(*) filter (where status = 'draft')
  )
  from totals
$$;

create or replace function public.next_invoice_number(uid uuid)
returns text
language plpgsql
security invoker
as $$
declare
  next_num integer;
begin
  perform pg_advisory_xact_lock(hashtext(uid::text));

  select coalesce(max(
    case
      when number ~ '^INV-\d+$'
      then (regexp_replace(number, '[^0-9]', '', 'g'))::integer
      else 0
    end
  ), 0) + 1
  into next_num
  from public.invoices
  where user_id = uid;

  return 'INV-' || lpad(next_num::text, 4, '0');
end;
$$;