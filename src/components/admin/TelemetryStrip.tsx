"use client";

import { motion } from "framer-motion";
import { Activity, Layers } from "lucide-react";
import { DashboardSummary, MemberDTO } from "@/lib/member-dto";
import { getPlanConfig, PLAN_LIST } from "@/lib/plans";
import { FilterTab } from "./OverviewKpis";

interface TelemetryStripProps {
  members: MemberDTO[];
  summary: DashboardSummary;
  onSelectTab: (tab: FilterTab) => void;
}

export function TelemetryStrip({
  members,
  summary,
  onSelectTab,
}: TelemetryStripProps) {
  const total = Math.max(1, summary.totalMembers);
  const activePct =
    summary.totalMembers === 0
      ? 0
      : Math.round((summary.activeCount / total) * 100);
  const expiringPct =
    summary.totalMembers === 0
      ? 0
      : Math.round((summary.expiringSoonCount / total) * 100);
  const expiredPct =
    summary.totalMembers === 0
      ? 0
      : Math.max(0, 100 - activePct - expiringPct);

  const validMembers = members.filter((m) => m.status !== "EXPIRED");
  const planBreakdown = PLAN_LIST.map((plan) => {
    const count = validMembers.filter((m) => m.plan === plan.id).length;
    const mrr = validMembers
      .filter((m) => m.plan === plan.id)
      .reduce((acc, m) => acc + m.pricePaid / getPlanConfig(m.plan).months, 0);
    const share =
      summary.monthlyRevenue > 0
        ? Math.round((mrr / summary.monthlyRevenue) * 100)
        : 0;
    return {
      id: plan.id,
      label: plan.label,
      marketingName: plan.marketingName,
      count,
      mrr: Math.round(mrr),
      share,
    };
  });

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Roster Health Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-200 hover:border-white/15 lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#CCFF00]" />
            <h2 className="text-xs font-bold tracking-[0.14em] text-zinc-200 uppercase">
              Subscription Health Distribution
            </h2>
          </div>
          <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
            {summary.currentlyValidCount}/{summary.totalMembers} passes valid
          </span>
        </div>

        {/* Segmented Proportion Bar */}
        <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06] p-0.5">
          {summary.activeCount > 0 && (
            <div
              style={{ width: `${activePct}%` }}
              className="h-full rounded-l-full bg-emerald-400 transition-all duration-500"
            />
          )}
          {summary.expiringSoonCount > 0 && (
            <div
              style={{ width: `${expiringPct}%` }}
              className="mx-0.5 h-full bg-amber-400 transition-all duration-500"
            />
          )}
          {summary.expiredCount > 0 && (
            <div
              style={{ width: `${expiredPct}%` }}
              className="h-full rounded-r-full bg-red-500 transition-all duration-500"
            />
          )}
        </div>

        {/* Clickable Legend Pills */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectTab("ACTIVE")}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/35 hover:bg-emerald-500/[0.05] active:scale-[0.98]"
          >
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Active
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-base font-extrabold text-white tabular-nums">
                {summary.activeCount}
              </span>
              <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
                {activePct}%
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("EXPIRING_SOON")}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/35 hover:bg-amber-500/[0.05] active:scale-[0.98]"
          >
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Expiring ≤5d
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-base font-extrabold text-white tabular-nums">
                {summary.expiringSoonCount}
              </span>
              <span className="font-mono text-[11px] text-amber-300 tabular-nums">
                {expiringPct}%
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("EXPIRED")}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-red-500/35 hover:bg-red-500/[0.05] active:scale-[0.98]"
          >
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Expired
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-base font-extrabold text-white tabular-nums">
                {summary.expiredCount}
              </span>
              <span className="font-mono text-[11px] text-red-400 tabular-nums">
                {expiredPct}%
              </span>
            </div>
          </button>
        </div>
      </motion.div>

      {/* Right: Active Plan Revenue Mix */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14 }}
        className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-200 hover:border-white/15 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#FF5500]" />
            <h2 className="text-xs font-bold tracking-[0.14em] text-zinc-200 uppercase">
              Active Tier Mix
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#CCFF00] tabular-nums">
            {`${summary.monthlyRevenue.toLocaleString()} DT / mo`}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {planBreakdown.map((tier) => (
            <div key={tier.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{tier.label}</span>
                  <span className="text-[11px] text-zinc-500">
                    {tier.count} {tier.count === 1 ? "member" : "members"}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-zinc-300 tabular-nums">
                  {`${tier.mrr} DT · ${tier.share}%`}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  style={{ width: `${tier.share}%` }}
                  className={`h-full rounded-full transition-all duration-500 ${
                    tier.id === "1_YEAR"
                      ? "bg-[#CCFF00]"
                      : tier.id === "3_MONTHS"
                      ? "bg-[#FF5500]"
                      : "bg-zinc-300"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
