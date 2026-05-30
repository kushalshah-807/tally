import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getInvoice } from "@/app/(app)/actions";
import { lineItemTotal } from "@/lib/invoices";
import { formatCurrency, formatDate, relativeDueDate } from "@/lib/utils/format";
import { StatusPill } from "@/components/ui/status-pill";
import { InvoiceActions } from "@/components/invoices/invoice-actions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const invoice = await getInvoice(id);
  return { title: invoice ? `${invoice.number} · Tally` : "Invoice · Tally" };
}

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await getInvoice(id);
  if (!invoice) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M10 3L5 8l5 5" />
          </svg>
          All invoices
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/invoices/${invoice.id}/edit`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 15 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M10.5 2.5l2 2L5 12H3v-2L10.5 2.5z" />
            </svg>
            Edit
          </Link>
          <InvoiceActions id={invoice.id} status={invoice.resolved_status} />
        </div>
      </div>

      <article className="mt-7 overflow-hidden rounded-card border border-line bg-surface shadow-card">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-8 py-7">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl tracking-tight">{invoice.number}</h1>
              <StatusPill status={invoice.resolved_status} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {invoice.resolved_status === "paid"
                ? "Paid in full"
                : relativeDueDate(invoice.due_date)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted">Amount due</p>
            <p className="tabular font-display text-3xl tracking-tight">
              {formatCurrency(invoice.total)}
            </p>
          </div>
        </header>

        <div className="grid gap-6 px-8 py-6 sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-faint">Billed to</p>
            <p className="mt-1.5 text-sm font-medium">{invoice.client.name}</p>
            {invoice.client.company && (
              <p className="text-sm text-muted">{invoice.client.company}</p>
            )}
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-faint">Issued</p>
            <p className="mt-1.5 text-sm">{formatDate(invoice.issue_date)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-faint">Due</p>
            <p className="mt-1.5 text-sm">{formatDate(invoice.due_date)}</p>
          </div>
        </div>

        <div className="px-8 pb-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-faint">
                <th className="pb-2 font-medium">Description</th>
                <th className="pb-2 text-right font-medium">Qty</th>
                <th className="pb-2 text-right font-medium">Rate</th>
                <th className="pb-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {invoice.line_items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4">{item.description}</td>
                  <td className="tabular py-3 text-right text-muted">{item.quantity}</td>
                  <td className="tabular py-3 text-right text-muted">
                    {formatCurrency(item.unit_price)}
                  </td>
                  <td className="tabular py-3 text-right font-medium">
                    {formatCurrency(lineItemTotal(item))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end px-8 py-5">
          <div className="w-48 border-t-2 border-ink pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">Total</span>
              <span className="tabular font-display text-xl">
                {formatCurrency(invoice.total)}
              </span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <div className="bg-paper/50 border-t border-line px-8 py-5">
            <p className="text-xs uppercase tracking-wide text-faint">Notes</p>
            <p className="mt-1.5 whitespace-pre-line text-sm text-muted">
              {invoice.notes}
            </p>
          </div>
        )}
      </article>
    </div>
  );
}
