"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { MonthlyPoint } from "@/lib/types";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils/format";

export function CashFlowChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="paidFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="outFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.16} />
              <stop offset="100%" stopColor="var(--warning)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--faint)", fontSize: 12 }}
            dy={8}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--faint)", fontSize: 12 }}
            tickFormatter={(v: number) => formatCompactCurrency(v)}
            width={64}
          />
          <Tooltip
            cursor={{ stroke: "var(--line)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--line)",
              boxShadow: "0 12px 40px -12px rgba(24,24,27,.22)",
              fontSize: 13,
            }}
            formatter={(value: number, name) => [
              formatCurrency(value),
              name === "paid" ? "Paid" : "Outstanding",
            ]}
          />
          <Area
            type="monotone"
            dataKey="paid"
            stroke="var(--accent)"
            strokeWidth={2}
            fill="url(#paidFill)"
          />
          <Area
            type="monotone"
            dataKey="outstanding"
            stroke="var(--warning)"
            strokeWidth={2}
            fill="url(#outFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
