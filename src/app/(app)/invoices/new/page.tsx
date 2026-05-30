import Link from "next/link";
import { getClients } from "@/app/(app)/actions";
import { InvoiceForm } from "@/components/invoices/invoice-form";

export const metadata = { title: "New invoice · Tally" };

export default async function NewInvoicePage() {
  const clients = await getClients();

  return (
    <div className="mx-auto max-w-2xl">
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
        Back to invoices
      </Link>
      <h1 className="mt-3 font-display text-3xl tracking-tight">New invoice</h1>
      <p className="mt-1 text-sm text-muted">
        Add line items and we&rsquo;ll total it up. The number is assigned automatically.
      </p>
      <div className="mt-7">
        <InvoiceForm clients={clients} />
      </div>
    </div>
  );
}
