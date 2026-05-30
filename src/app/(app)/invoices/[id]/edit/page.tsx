import { notFound } from "next/navigation";
import Link from "next/link";
import { getInvoice, getClients } from "@/app/(app)/actions";
import { InvoiceEditForm } from "@/components/invoices/invoice-edit-form";

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [invoice, clients] = await Promise.all([getInvoice(id), getClients()]);
  if (!invoice) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/invoices/${id}`}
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
        Back to {invoice.number}
      </Link>
      <h1 className="mt-3 font-display text-3xl tracking-tight">Edit invoice</h1>
      <p className="mt-1 text-sm text-muted">{invoice.number}</p>
      <div className="mt-7">
        <InvoiceEditForm invoice={invoice} clients={clients} />
      </div>
    </div>
  );
}

