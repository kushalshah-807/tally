import type { Metadata } from "next";
import Link from "next/link";
import { getDashboardData } from "@/app/(app)/actions";
import { formatCurrency, formatDate, relativeDueDate } from "@/lib/utils/format";
import { MetricCard } from "@/components/dashboard/metric-card";
import { CashFlowChart } from "@/components/dashboard/cash-flow-chart";
import { StatusPill } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard · Tally" };

export default async function DashboardPage() {
  const { metrics, attention, recent, series } = await getDashboardData();

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Overview</p>
          <h1 className="font-display text-3xl tracking-tight">
            Here&rsquo;s where things stand
          </h1>
        </div>
        <Link href="/invoices/new">
          <Button>New invoice</Button>
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          label="Outstanding"
          value={formatCurrency(metrics.outstanding)}
          sub="Awaiting payment"
          delay={0}
        />
        <MetricCard
          label="Paid this month"
          value={formatCurrency(metrics.paidThisMonth)}
          tone="positive"
          sub="Since the 1st"
          delay={60}
        />
        <MetricCard
          label="Overdue"
          value={formatCurrency(metrics.overdueAmount)}
          tone={metrics.overdueCount > 0 ? "danger" : "default"}
          sub={
            metrics.overdueCount === 0
              ? "Nothing past due - nice"
              : `${metrics.overdueCount} invoice${metrics.overdueCount > 1 ? "s" : ""} need chasing`
          }
          delay={120}
        />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-lg">Cash flow</h2>
            <p className="text-xs text-faint">Last 6 months</p>
          </div>
          <CashFlowChart data={series} />
          <div className="mt-3 flex gap-5 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent" /> Paid
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-warning" /> Outstanding
            </span>
          </div>
        </div>

        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg">Needs attention</h2>
          {attention.length === 0 ? (
            <p className="mt-6 text-sm text-muted">
              You&rsquo;re all caught up. No overdue invoices.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {attention.map((inv) => (
                <li key={inv.id}>
                  <Link
                    href={`/invoices/${inv.id}`}
                    className="-mx-2 flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-paper"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{inv.client.name}</p>
                      <p className="text-xs text-danger">
                        {relativeDueDate(inv.due_date)}
                      </p>
                    </div>
                    <span className="tabular text-sm font-medium">
                      {formatCurrency(inv.total)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mt-6 rounded-card border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between px-6 py-4">
          <h2 className="font-display text-lg">Recent invoices</h2>
          <Link
            href="/invoices"
            className="text-sm font-medium text-accent hover:underline"
          >
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-6 pb-10 pt-4 text-center">
            <p className="text-sm text-muted">No invoices yet.</p>
            <Link href="/invoices/new" className="mt-3 inline-block">
              <Button variant="secondary" size="sm">
                Create your first invoice
              </Button>
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((inv) => (
              <li key={inv.id}>
                <Link
                  href={`/invoices/${inv.id}`}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-paper"
                >
                  <span className="tabular w-20 text-sm text-muted">{inv.number}</span>
                  <span className="flex-1 truncate text-sm font-medium">
                    {inv.client.name}
                  </span>
                  <span className="hidden text-sm text-muted sm:block">
                    {formatDate(inv.issue_date)}
                  </span>
                  <StatusPill status={inv.resolved_status} />
                  <span className="tabular w-24 text-right text-sm font-medium">
                    {formatCurrency(inv.total)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
