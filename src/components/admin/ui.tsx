import type { ReactNode } from "react";
import type { Status } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";

export const input = "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-hidden transition-colors placeholder:text-muted-foreground/60 focus:border-gold";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>{children}</div>;
}

const STATUS_STYLE: Record<Status, string> = {
  Pending: "bg-gold/10 text-gold border-gold/30",
  Confirmed: "bg-[oklch(0.72_0.17_150/12%)] text-[oklch(0.78_0.15_150)] border-[oklch(0.72_0.17_150/30%)]",
  Completed: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium", STATUS_STYLE[status])}>{status}</span>;
}

export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <h1 className="font-sans text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
