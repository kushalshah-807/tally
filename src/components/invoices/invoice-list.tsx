"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { StatusPill } from "@/components/ui/status-pill";
import type { InvoiceWithDetails, InvoiceStatus } from "@/lib/types";

const FILTERS: { key: InvoiceStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "sent", label: "Sent" },
  { key: "overdue", label: "Overdue" },
  { key: "paid", label: "Paid" },
  { key: "draft", label: "Draft" },
];

export function InvoiceList({ invoices }: { invoices: InvoiceWithDetails[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<InvoiceStatus | "all">("all");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: invoices.length };
    for (const inv of invoices) {
      c[inv.resolved_status] = (c[inv.resolved_status] ?? 0) + 1;
    }
    return c;
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (filter !== "all" && inv.resolved_status !== filter) return false;
      if (!q) return true;
      return (
        inv.client.name.toLowerCase().includes(q) ||
        inv.number.toLowerCase().includes(q) ||
        (inv.client.company?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [invoices, query, filter]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-xs flex-1">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="m11 11 3 3" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search client or number…"
            className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm placeholder:text-faint focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                filter === key ? "bg-ink text-paper" : "hover:bg-line/50 text-muted",
              )}
            >
              {label}
              {counts[key] ? (
                <span className="ml-1.5 text-xs opacity-60">{counts[key]}</span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-card border border-line bg-surface shadow-card">
        {invoices.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium">No invoices yet</p>
            <p className="mt-1 text-sm text-muted">
              Create your first invoice to get started.
            </p>
            <Link
              href="/invoices/new"
              className="mt-4 inline-flex h-9 items-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-paper"
            >
              New invoice
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-card">
            <div className="min-w-[580px]">
              <div className="bg-surface/95 sticky top-0 z-10 grid grid-cols-[5rem_1fr_8rem_7rem_6rem] gap-4 border-b border-line px-6 py-3 text-xs font-medium uppercase tracking-wide text-faint backdrop-blur-sm">
                <span>Number</span>
                <span>Client</span>
                <span>Issued</span>
                <span>Status</span>
                <span className="text-right">Amount</span>
              </div>

              {filtered.length === 0 ? (
                <p className="px-6 py-12 text-center text-sm text-muted">
                  No invoices match this filter.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {filtered.map((inv) => (
                    <li key={inv.id}>
                      <Link
                        href={`/invoices/${inv.id}`}
                        className="grid grid-cols-[5rem_1fr_8rem_7rem_6rem] items-center gap-4 px-6 py-4 transition-colors hover:bg-paper"
                      >
                        <span className="tabular text-sm text-muted">{inv.number}</span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {inv.client.name}
                          </span>
                          {inv.client.company && (
                            <span className="block truncate text-xs text-faint">
                              {inv.client.company}
                            </span>
                          )}
                        </span>
                        <span className="text-sm text-muted">
                          {formatDate(inv.issue_date)}
                        </span>
                        <span>
                          <StatusPill status={inv.resolved_status} />
                        </span>
                        <span className="tabular text-right text-sm font-medium">
                          {formatCurrency(inv.total)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
