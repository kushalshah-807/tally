import { z } from "zod";

export const lineItemSchema = z.object({
  description: z.string().trim().min(1, "Description is required").max(200),
  quantity: z.coerce.number().positive("Must be greater than 0").max(100_000),
  unit_price: z.coerce.number().min(0, "Cannot be negative").max(10_000_000),
});

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine((v) => !isNaN(Date.parse(v)), "Invalid date");

export const invoiceSchema = z
  .object({
    client_id: z.string().uuid("Select a client"),
    issue_date: isoDate,
    due_date: isoDate,
    status: z.enum(["draft", "sent", "paid"]),
    notes: z.string().trim().max(1000).optional().or(z.literal("")),
    line_items: z.array(lineItemSchema).min(1, "Add at least one line item"),
  })
  .refine((data) => new Date(data.due_date) >= new Date(data.issue_date), {
    message: "Due date cannot be before the issue date",
    path: ["due_date"],
  });

export const clientSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
});

export const authSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter")
    .regex(/[0-9]/, "Password must include at least one number"),
});

export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type ClientInput = z.infer<typeof clientSchema>;
export type AuthInput = z.infer<typeof authSchema>;
