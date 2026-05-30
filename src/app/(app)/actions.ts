"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { invoiceSchema, clientSchema } from "@/lib/validations/schemas";
import { resolveStatus, invoiceTotal, buildMonthlySeries } from "@/lib/invoices";
import type {
  InvoiceWithDetails,
  Client,
  LineItem,
  InvoiceStatus,
  DashboardMetrics,
  MonthlyPoint,
} from "@/lib/types";

const uuidSchema = z.string().uuid();

const INVOICE_SELECT = `
  id, user_id, client_id, number, status, issue_date, due_date, notes, created_at,
  client:clients ( id, name, company ),
  line_items ( id, invoice_id, description, quantity, unit_price )
` as const;

type RawInvoiceRow = {
  id: string;
  user_id: string;
  client_id: string;
  number: string;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string;
  notes: string | null;
  created_at: string;
  client: InvoiceWithDetails["client"] | InvoiceWithDetails["client"][] | null;
  line_items: LineItem[] | null;
};

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

function firstOf<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function toInvoiceWithDetails(
  row: RawInvoiceRow,
  now: Date = new Date(),
): InvoiceWithDetails {
  const items = row.line_items ?? [];
  const client = firstOf(row.client);
  return {
    id: row.id,
    user_id: row.user_id,
    client_id: row.client_id,
    number: row.number,
    status: row.status,
    issue_date: row.issue_date,
    due_date: row.due_date,
    notes: row.notes,
    created_at: row.created_at,
    client: client ?? { id: row.client_id, name: "Unknown client", company: null },
    line_items: items,
    total: invoiceTotal(items),
    resolved_status: resolveStatus(row.status, row.due_date, now),
  };
}

export interface DashboardData {
  metrics: DashboardMetrics;
  attention: InvoiceWithDetails[];
  recent: InvoiceWithDetails[];
  series: MonthlyPoint[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const { supabase } = await requireUser();

  const today = new Date().toISOString().split("T")[0];
  const sixMonthsAgo = new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1)
    .toISOString()
    .split("T")[0];

  const [metricsRes, attentionRes, recentRes, chartRes] = await Promise.all([
    supabase.rpc("get_dashboard_metrics"),
    supabase
      .from("invoices")
      .select(INVOICE_SELECT)
      .eq("status", "sent")
      .lt("due_date", today)
      .order("due_date", { ascending: true })
      .limit(4),
    supabase
      .from("invoices")
      .select(INVOICE_SELECT)
      .order("issue_date", { ascending: false })
      .limit(5),
    supabase
      .from("invoices")
      .select(INVOICE_SELECT)
      .gte("issue_date", sixMonthsAgo)
      .order("issue_date", { ascending: false }),
  ]);

  const now = new Date();
  const attention = ((attentionRes.data ?? []) as RawInvoiceRow[]).map((r) =>
    toInvoiceWithDetails(r, now),
  );
  const recent = ((recentRes.data ?? []) as RawInvoiceRow[]).map((r) =>
    toInvoiceWithDetails(r, now),
  );
  const chartInvoices = ((chartRes.data ?? []) as RawInvoiceRow[]).map((r) =>
    toInvoiceWithDetails(r, now),
  );

  const raw = metricsRes.data as {
    outstanding: number;
    paidThisMonth: number;
    overdueAmount: number;
    overdueCount: number;
    draftCount: number;
  } | null;

  const metrics: DashboardMetrics = raw ?? {
    outstanding: 0,
    paidThisMonth: 0,
    overdueAmount: 0,
    overdueCount: 0,
    draftCount: 0,
  };

  return { metrics, attention, recent, series: buildMonthlySeries(chartInvoices) };
}

export async function getInvoices(): Promise<InvoiceWithDetails[]> {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("invoices")
    .select(INVOICE_SELECT)
    .order("issue_date", { ascending: false })
    .limit(250);

  if (error) throw new Error(error.message);

  const now = new Date();
  return ((data ?? []) as RawInvoiceRow[]).map((row) => toInvoiceWithDetails(row, now));
}

export async function getInvoice(id: string): Promise<InvoiceWithDetails | null> {
  if (!uuidSchema.safeParse(id).success) return null;
  const { supabase } = await requireUser();

  const { data } = await supabase
    .from("invoices")
    .select(INVOICE_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;
  return toInvoiceWithDetails(data as RawInvoiceRow);
}

export async function getClients(): Promise<Client[]> {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("clients")
    .select("*")
    .order("name", { ascending: true });
  return data ?? [];
}

export interface ActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

function parseLineItems(formData: FormData) {
  const descriptions = formData.getAll("description") as string[];
  const quantities = formData.getAll("quantity") as string[];
  const prices = formData.getAll("unit_price") as string[];

  return descriptions.map((description, i) => ({
    description,
    quantity: quantities[i] ?? "0",
    unit_price: prices[i] ?? "0",
  }));
}

export async function createInvoice(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const parsed = invoiceSchema.safeParse({
    client_id: formData.get("client_id"),
    issue_date: formData.get("issue_date"),
    due_date: formData.get("due_date"),
    status: formData.get("status"),
    notes: formData.get("notes") ?? "",
    line_items: parseLineItems(formData),
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "Please check the form for errors." };
  }

  const { data: nextNumber, error: numError } = await supabase.rpc(
    "next_invoice_number",
    { uid: user.id },
  );
  if (numError || !nextNumber) return { error: "Could not generate invoice number." };

  const { data: invoice, error } = await supabase
    .from("invoices")
    .insert({
      user_id: user.id,
      client_id: parsed.data.client_id,
      number: nextNumber as string,
      status: parsed.data.status,
      issue_date: parsed.data.issue_date,
      due_date: parsed.data.due_date,
      notes: parsed.data.notes || null,
    })
    .select("id")
    .single();

  if (error || !invoice) return { error: "Could not create the invoice." };

  const items = parsed.data.line_items.map((item) => ({
    invoice_id: invoice.id,
    description: item.description,
    quantity: item.quantity,
    unit_price: Math.round(item.unit_price * 100),
  }));

  const { error: itemsError } = await supabase.from("line_items").insert(items);
  if (itemsError) {
    await supabase.from("invoices").delete().eq("id", invoice.id);
    return { error: "Could not save line items." };
  }

  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  redirect("/invoices");
}

export async function updateInvoiceStatus(
  id: string,
  status: "draft" | "sent" | "paid",
): Promise<ActionState> {
  if (!uuidSchema.safeParse(id).success) return { error: "Invalid invoice ID." };
  const { supabase } = await requireUser();
  const { error } = await supabase.from("invoices").update({ status }).eq("id", id);
  if (error) return { error: "Could not update the invoice status." };
  revalidatePath("/invoices");
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/dashboard");
  return {};
}

export async function deleteInvoice(id: string) {
  if (!uuidSchema.safeParse(id).success) return;
  const { supabase } = await requireUser();
  await supabase.from("invoices").delete().eq("id", id);
  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  redirect("/invoices");
}

export async function createClientRecord(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email") ?? "",
    company: formData.get("company") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { error } = await supabase.from("clients").insert({
    user_id: user.id,
    name: parsed.data.name,
    email: parsed.data.email || null,
    company: parsed.data.company || null,
  });

  if (error) return { error: "Could not save the client." };

  revalidatePath("/clients");
  revalidatePath("/invoices/new");
  return {};
}

export async function updateClient(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!uuidSchema.safeParse(id).success) return { error: "Invalid client ID." };
  const { supabase } = await requireUser();

  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email") ?? "",
    company: formData.get("company") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { error } = await supabase
    .from("clients")
    .update({
      name: parsed.data.name,
      email: parsed.data.email || null,
      company: parsed.data.company || null,
    })
    .eq("id", id);

  if (error) return { error: "Could not update the client." };

  revalidatePath("/clients");
  revalidatePath("/invoices/new");
  return {};
}

export async function deleteClient(id: string): Promise<ActionState> {
  if (!uuidSchema.safeParse(id).success) return { error: "Invalid client ID." };
  const { supabase } = await requireUser();

  const { error } = await supabase.from("clients").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      return { error: "This client has invoices. Delete their invoices first." };
    }
    return { error: "Could not delete the client." };
  }

  revalidatePath("/clients");
  revalidatePath("/invoices/new");
  return {};
}

export async function updateInvoice(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!uuidSchema.safeParse(id).success) return { error: "Invalid invoice ID." };
  const { supabase } = await requireUser();

  const parsed = invoiceSchema.safeParse({
    client_id: formData.get("client_id"),
    issue_date: formData.get("issue_date"),
    due_date: formData.get("due_date"),
    status: formData.get("status"),
    notes: formData.get("notes") ?? "",
    line_items: parseLineItems(formData),
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "Please check the form for errors." };
  }

  const { error } = await supabase
    .from("invoices")
    .update({
      client_id: parsed.data.client_id,
      status: parsed.data.status,
      issue_date: parsed.data.issue_date,
      due_date: parsed.data.due_date,
      notes: parsed.data.notes || null,
    })
    .eq("id", id);

  if (error) return { error: "Could not update the invoice." };

  await supabase.from("line_items").delete().eq("invoice_id", id);

  const items = parsed.data.line_items.map((item) => ({
    invoice_id: id,
    description: item.description,
    quantity: item.quantity,
    unit_price: Math.round(item.unit_price * 100),
  }));

  const { error: itemsError } = await supabase.from("line_items").insert(items);
  if (itemsError) return { error: "Could not update line items." };

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/dashboard");
  redirect(`/invoices/${id}`);
}
