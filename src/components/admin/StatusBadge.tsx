"use client";

import { SubscriptionStatus } from "@/lib/plans";

interface StatusBadgeProps {
  status: SubscriptionStatus;
}

const STATUS_STYLES: Record<
  SubscriptionStatus,
  { label: string; dot: string; wrapper: string }
> = {
  ACTIVE: {
    label: "Active",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]",
    wrapper:
      "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
  },
  EXPIRING_SOON: {
    label: "Expiring Soon",
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]",
    wrapper:
      "border-amber-500/40 bg-amber-500/12 text-amber-300",
  },
  EXPIRED: {
    label: "Expired",
    dot: "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.85)]",
    wrapper: "border-red-500/35 bg-red-500/12 text-red-300",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${cfg.wrapper}`}
    >
      <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function formatCountdownLabel(remainingDays: number): string {
  if (remainingDays > 1) return `${remainingDays} days left`;
  if (remainingDays === 1) return "1 day left";
  if (remainingDays === 0) return "Expires today";
  if (remainingDays === -1) return "Expired 1d ago";
  return `Expired ${Math.abs(remainingDays)}d ago`;
}
