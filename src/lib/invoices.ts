import type {
  InvoiceStatus,
  LineItem,
  InvoiceWithDetails,
  MonthlyPoint,
} from "@/lib/types";

export function lineItemTotal(item: Pick<LineItem, "quantity" | "unit_price">): number {
  return Math.round(item.quantity * item.unit_price);
}

export function invoiceTotal(items: Pick<LineItem, "quantity" | "unit_price">[]): number {
  return items.reduce((sum, item) => sum + lineItemTotal(item), 0);
}

export function resolveStatus(
  status: InvoiceStatus,
  dueDate: string,
  now: Date = new Date(),
): InvoiceStatus {
  if (status !== "sent") return status;
  const due = new Date(dueDate + "T23:59:59");
  return due < now ? "overdue" : "sent";
}

export function buildMonthlySeries(invoices: InvoiceWithDetails[]): MonthlyPoint[] {
  const now = new Date();
  const points: MonthlyPoint[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });

    let paid = 0;
    let outstanding = 0;

    for (const inv of invoices) {
      const issued = new Date(inv.issue_date + "T00:00:00");
      const invKey = `${issued.getFullYear()}-${issued.getMonth()}`;
      if (invKey !== key) continue;

      if (inv.resolved_status === "paid") paid += inv.total;
      else if (inv.resolved_status === "sent" || inv.resolved_status === "overdue") {
        outstanding += inv.total;
      }
    }

    points.push({ month: label, paid, outstanding });
  }

  return points;
}
