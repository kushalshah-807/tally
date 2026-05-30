import Link from "next/link";
import { getInvoices } from "@/app/(app)/actions";
import { InvoiceList } from "@/components/invoices/invoice-list";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Invoices · Tally" };

export default async function InvoicesPage() {
  const invoices = await getInvoices();

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Invoices</p>
          <h1 className="font-display text-3xl tracking-tight">
            {invoices.length} invoice{invoices.length === 1 ? "" : "s"}
          </h1>
        </div>
        <Link href="/invoices/new">
          <Button>New invoice</Button>
        </Link>
      </header>

      <InvoiceList invoices={invoices} />
    </div>
  );
}
