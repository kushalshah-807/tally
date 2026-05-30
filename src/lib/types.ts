export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";

export interface Client {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  company: string | null;
  created_at: string;
}

export interface LineItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
}

export interface Invoice {
  id: string;
  user_id: string;
  client_id: string;
  number: string;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string;
  notes: string | null;
  created_at: string;
}

export interface InvoiceWithDetails extends Invoice {
  client: Pick<Client, "id" | "name" | "company">;
  line_items: LineItem[];
  total: number;
  resolved_status: InvoiceStatus;
}

export interface DashboardMetrics {
  outstanding: number;
  paidThisMonth: number;
  overdueAmount: number;
  overdueCount: number;
  draftCount: number;
}

export interface MonthlyPoint {
  month: string;
  paid: number;
  outstanding: number;
}
