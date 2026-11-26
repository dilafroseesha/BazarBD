import Link from "next/link";
import type { ReactNode } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/lib/data/types";

export function Price({
  value,
  original,
  size = "md",
}: {
  value: number;
  original?: number;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-3xl",
  } as const;
  return (
    <span className="flex flex-wrap items-baseline gap-2">
      <span className={cn("font-semibold text-brand", sizes[size])}>{formatPrice(value)}</span>
      {original && original > value ? (
        <span
          className={cn(
            "text-gray-400 line-through",
            size === "lg" ? "text-base" : "text-xs",
          )}
        >
          {formatPrice(original)}
        </span>
      ) : null}
    </span>
  );
}

export function Stars({
  rating,
  count,
  compact = false,
  showValue = true,
}: {
  rating: number;
  count?: number;
  compact?: boolean;
  showValue?: boolean;
}) {
  const rounded = Math.round(rating);
  return (
    <span className="flex items-center gap-1.5">
      <span className="flex shrink-0 items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(
              compact ? "h-3 w-3" : "h-3.5 w-3.5",
              i < rounded ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200",
            )}
          />
        ))}
      </span>
      {showValue ? (
        <span className={cn("whitespace-nowrap text-gray-500", compact ? "text-[11px]" : "text-xs")}>
          {rating.toFixed(1)}
          {count != null ? ` (${count.toLocaleString()})` : ""}
        </span>
      ) : null}
    </span>
  );
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-sky-50 text-sky-700 ring-sky-200",
  processing: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  shipped: "bg-violet-50 text-violet-700 ring-violet-200",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset",
        STATUS_STYLES[status],
      )}
    >
      {status}
    </span>
  );
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand">
        {icon}
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p>
      {action ? (
        <Link href={action.href} className="btn-primary mt-5">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
