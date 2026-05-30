import { cn } from "@/lib/utils/cn";

interface MetricCardProps {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "danger" | "positive";
  delay?: number;
}

export function MetricCard({
  label,
  value,
  sub,
  tone = "default",
  delay = 0,
}: MetricCardProps) {
  return (
    <div
      className="animate-fade-up rounded-card border border-line bg-surface p-6 shadow-card"
      style={{ animationDelay: `${delay}ms` }}
    >
      <p className="text-sm text-muted">{label}</p>
      <p
        className={cn(
          "tabular mt-2 font-display text-3xl tracking-tight",
          tone === "danger" && "text-danger",
          tone === "positive" && "text-positive",
        )}
      >
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-faint">{sub}</p>}
    </div>
  );
}
