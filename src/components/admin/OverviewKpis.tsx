"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  ShieldAlert,
  Users,
} from "lucide-react";
import { DashboardSummary, MemberDTO } from "@/lib/member-dto";
import { getPlanConfig } from "@/lib/plans";

export type FilterTab = "ALL" | "ACTIVE" | "EXPIRING_SOON" | "EXPIRED";

interface OverviewKpisProps {
  members: MemberDTO[];
  summary: DashboardSummary;
  activeTab: FilterTab;
  onSelectTab: (tab: FilterTab) => void;
}

export function OverviewKpis({
  members,
  summary,
  activeTab,
  onSelectTab,
}: OverviewKpisProps) {
  const retentionPct =
    summary.totalMembers > 0
      ? Math.round((summary.currentlyValidCount / summary.totalMembers) * 100)
      : 0;

  const avgRevenuePerValid =
    summary.currentlyValidCount > 0
      ? Math.round(summary.monthlyRevenue / summary.currentlyValidCount)
      : 0;

  const recoverableMrr = Math.round(
    members
      .filter((m) => m.status === "EXPIRED")
      .reduce((acc, m) => acc + m.pricePaid / getPlanConfig(m.plan).months, 0)
  );

  const cards = [
    {
      id: "active-members",
      label: "Active Members",
      value: summary.currentlyValidCount.toString(),
      pill: `${retentionPct}% roster`,
      subtext: `${summary.activeCount} healthy · ${summary.expiringSoonCount} ending ≤5d`,
      icon: Users,
      accent: "emerald" as const,
      filterTab: "ACTIVE" as FilterTab,
    },
    {
      id: "expiring-soon",
      label: "Expiring Soon",
      value: summary.expiringSoonCount.toString(),
      pill: "≤ 5 days",
      subtext: "Subscriptions in renewal window",
      icon: AlertTriangle,
      accent: "amber" as const,
      filterTab: "EXPIRING_SOON" as FilterTab,
    },
    {
      id: "expired",
      label: "Expired Passes",
      value: summary.expiredCount.toString(),
      pill: `+${recoverableMrr} DT/mo`,
      subtext: "Potential MRR via 1-click renewal",
      icon: ShieldAlert,
      accent: "red" as const,
      filterTab: "EXPIRED" as FilterTab,
    },
    {
      id: "monthly-revenue",
      label: "Monthly Revenue",
      value: `${summary.monthlyRevenue.toLocaleString()} DT`,
      pill: `${avgRevenuePerValid} DT avg`,
      subtext: `MRR across ${summary.currentlyValidCount} active passes`,
      icon: Banknote,
      accent: "lime" as const,
      filterTab: "ALL" as FilterTab,
      showSparkline: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isFiltered =
          card.filterTab !== "ALL" && activeTab === card.filterTab;

        const styles = {
          emerald: {
            border: isFiltered
              ? "border-emerald-400/60 bg-emerald-500/[0.06]"
              : "border-white/[0.07] hover:border-emerald-500/35",
            icon: "border-emerald-500/25 bg-emerald-500/12 text-emerald-400",
            pill: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
          },
          amber: {
            border: isFiltered
              ? "border-amber-400/60 bg-amber-500/[0.06]"
              : "border-white/[0.07] hover:border-amber-500/35",
            icon: "border-amber-500/25 bg-amber-500/12 text-amber-300",
            pill: "border-amber-500/30 bg-amber-500/10 text-amber-300",
          },
          red: {
            border: isFiltered
              ? "border-red-400/60 bg-red-500/[0.06]"
              : "border-white/[0.07] hover:border-red-500/35",
            icon: "border-red-500/25 bg-red-500/12 text-red-400",
            pill: "border-red-500/25 bg-red-500/10 text-red-300",
          },
          lime: {
            border:
              "border-white/[0.07] hover:border-[#CCFF00]/40 bg-gradient-to-b from-[#13160D] to-[#0F0F11]",
            icon: "border-[#CCFF00]/30 bg-[#CCFF00]/12 text-[#CCFF00]",
            pill: "border-[#CCFF00]/30 bg-[#CCFF00]/12 text-[#CCFF00]",
          },
        }[card.accent];

        return (
          <motion.button
            key={card.id}
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.04 }}
            onClick={() => onSelectTab(card.filterTab)}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#0F0F11] p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] ${styles.border}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border ${styles.icon}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
                  {card.label}
                </span>
              </div>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${styles.pill}`}
              >
                {card.pill}
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <div className="font-display text-3xl font-black tracking-tight text-white tabular-nums">
                  {card.value}
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">{card.subtext}</p>
              </div>

              {card.showSparkline ? (
                <svg
                  viewBox="0 0 72 28"
                  className="h-7 w-16 shrink-0 text-[#CCFF00]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 22 L14 19 L24 20 L36 13 L48 14 L60 7 L70 4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="70" cy="4" r="2.5" fill="currentColor" />
                </svg>
              ) : (
                <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-300" />
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
