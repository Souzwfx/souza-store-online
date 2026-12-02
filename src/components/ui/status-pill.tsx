import { cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  PENDING: "border-amber-300/25 bg-amber-300/[0.07] text-amber-200",
  PAID: "border-emerald-300/25 bg-emerald-300/[0.07] text-emerald-200",
  PROCESSING: "border-sky-300/25 bg-sky-300/[0.07] text-sky-200",
  COMPLETED: "border-emerald-300/25 bg-emerald-300/[0.07] text-emerald-200",
  CANCELLED: "border-red-300/25 bg-red-300/[0.07] text-red-200",
  REFUNDED: "border-white/20 bg-white/[0.05] text-bone-soft",
  APPROVED: "border-emerald-300/25 bg-emerald-300/[0.07] text-emerald-200",
  REJECTED: "border-red-300/25 bg-red-300/[0.07] text-red-200",
};

export function StatusPill({
  status,
  kind = "order",
  className,
}: {
  status: string;
  kind?: "order" | "payment";
  className?: string;
}) {
  const label =
    kind === "payment" ? PAYMENT_STATUS_LABELS[status] : ORDER_STATUS_LABELS[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-[0.1em] uppercase",
        statusStyles[status] || "border-white/15 text-smoke",
        className,
      )}
    >
      {label || status}
    </span>
  );
}