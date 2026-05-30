"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { updateInvoice, type ActionState } from "@/app/(app)/actions";
import { formatCurrency } from "@/lib/utils/format";
import type { Client, InvoiceWithDetails } from "@/lib/types";

interface Row {
  key: string;
  description: string;
  quantity: string;
  unit_price: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} disabled={pending}>
      {pending ? "Saving…" : "Save changes"}
    </Button>
  );
}

export function InvoiceEditForm({
  invoice,
  clients,
}: {
  invoice: InvoiceWithDetails;
  clients: Client[];
}) {
  const router = useRouter();
  const action = updateInvoice.bind(null, invoice.id);
  const [state, formAction] = useActionState<ActionState, FormData>(action, {});

  const [rows, setRows] = useState<Row[]>(
    invoice.line_items.map((item) => ({
      key: crypto.randomUUID(),
      description: item.description,
      quantity: item.quantity.toString(),
      unit_price: (item.unit_price / 100).toString(),
    })),
  );

  const total = rows.reduce((sum, r) => {
    const q = Number.parseFloat(r.quantity) || 0;
    const p = Number.parseFloat(r.unit_price) || 0;
    return sum + Math.round(q * p * 100);
  }, 0);

  function updateRow(key: string, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function removeRow(key: string) {
    setRows((rs) => (rs.length === 1 ? rs : rs.filter((r) => r.key !== key)));
  }

  return (
    <form action={formAction} className="space-y-6">
      <div className="rounded-card border border-line bg-surface p-6 shadow-card">
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            name="client_id"
            label="Bill to"
            defaultValue={invoice.client_id}
            required
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.company ? ` - ${c.company}` : ""}
              </option>
            ))}
          </Select>
          <Select name="status" label="Status" defaultValue={invoice.status}>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
          </Select>
          <Input
            name="issue_date"
            type="date"
            label="Issue date"
            defaultValue={invoice.issue_date}
            required
          />
          <Input
            name="due_date"
            type="date"
            label="Due date"
            defaultValue={invoice.due_date}
            required
          />
        </div>
      </div>

      <div className="rounded-card border border-line bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg">Line items</h2>

        <div className="mt-4 space-y-3">
          {rows.map((row, i) => (
            <div
              key={row.key}
              className="grid grid-cols-[1fr_4.5rem_6rem_2rem] items-end gap-3"
            >
              <Input
                name="description"
                label={i === 0 ? "Description" : undefined}
                placeholder="Design retainer, March"
                value={row.description}
                onChange={(e) => updateRow(row.key, { description: e.target.value })}
                required
              />
              <Input
                name="quantity"
                label={i === 0 ? "Qty" : undefined}
                type="number"
                min="0"
                step="0.01"
                value={row.quantity}
                onChange={(e) => updateRow(row.key, { quantity: e.target.value })}
                required
              />
              <Input
                name="unit_price"
                label={i === 0 ? "Rate ($)" : undefined}
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={row.unit_price}
                onChange={(e) => updateRow(row.key, { unit_price: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => removeRow(row.key)}
                aria-label="Remove line"
                disabled={rows.length === 1}
                className="hover:bg-line/50 mb-1 grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:text-danger disabled:opacity-30"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M3 5h10M6.5 5V3.5h3V5M5 5l.5 8h5l.5-8" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setRows((rs) => [
              ...rs,
              {
                key: crypto.randomUUID(),
                description: "",
                quantity: "1",
                unit_price: "",
              },
            ])
          }
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
        >
          <span className="text-base leading-none">+</span> Add line
        </button>

        <div className="mt-6 flex items-baseline justify-end gap-6 border-t border-line pt-4">
          <span className="text-sm text-muted">Total</span>
          <span className="tabular font-display text-2xl">{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="rounded-card border border-line bg-surface p-6 shadow-card">
        <label htmlFor="notes" className="block text-sm font-medium">
          Notes <span className="font-normal text-faint">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={invoice.notes ?? ""}
          placeholder="Payment terms, thank-you note, bank details…"
          className="mt-1.5 w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-sm placeholder:text-faint focus:border-accent focus:outline-none"
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-[#f7e4e0] px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push(`/invoices/${invoice.id}`)}
        >
          Cancel
        </Button>
        <SubmitButton />
      </div>
    </form>
  );
}
