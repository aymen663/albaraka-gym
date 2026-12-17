"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Hourglass,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { formatCountdownLabel, StatusBadge } from "@/components/admin/StatusBadge";
import { MemberDTO } from "@/lib/member-dto";
import { formatReadableDate } from "@/lib/plans";

interface MemberDashboardClientProps {
  initialMember: MemberDTO;
  todayKey: string;
}

export function MemberDashboardClient({
  initialMember,
  todayKey: initialTodayKey,
}: MemberDashboardClientProps) {
  const router = useRouter();
  const [member, setMember] = useState<MemberDTO>(initialMember);
  const [todayKey, setTodayKey] = useState(initialTodayKey);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const lastUpdatedRef = useRef(initialMember.updatedAt);

  const syncMember = useCallback(async (manual = false) => {
    if (manual) setSyncing(true);
    try {
      const res = await fetch("/api/member/me", { cache: "no-store" });
      if (res.status === 401 || res.status === 404) {
        router.push("/member/login");
        router.refresh();
        return;
      }
      if (!res.ok) return;

      const data = (await res.json()) as {
        member?: MemberDTO;
        todayKey?: string;
      };
      if (data.member) {
        if (data.member.updatedAt !== lastUpdatedRef.current) {
          lastUpdatedRef.current = data.member.updatedAt;
          setSyncNotice("Subscription updated in real time");
          setTimeout(() => setSyncNotice(null), 4000);
        }
        setMember(data.member);
      }
      if (data.todayKey) {
        setTodayKey(data.todayKey);
      }
    } catch {
      // Keep current snapshot on transient network hiccup
    } finally {
      if (manual) setSyncing(false);
    }
  }, [router]);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("apex_member_sync");
      channel.onmessage = () => {
        void syncMember(false);
      };
    }

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncMember(false);
      }
    }, 4000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void syncMember(false);
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      channel?.close();
      clearInterval(interval);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [syncMember]);

  async function handleLogout() {
    await fetch("/api/member/logout", { method: "POST" });
    router.push("/member/login");
    router.refresh();
  }

  const progressPct =
    member.remainingDays <= 0
      ? 0
      : Math.min(
          100,
          Math.max(4, Math.round((member.remainingDays / member.totalDays) * 100))
        );

  const heroGlow =
    member.status === "ACTIVE"
      ? "from-emerald-500/12 via-[#0F0F11] to-[#0F0F11] border-emerald-500/30"
      : member.status === "EXPIRING_SOON"
      ? "from-amber-500/14 via-[#0F0F11] to-[#0F0F11] border-amber-500/35"
      : "from-red-500/14 via-[#0F0F11] to-[#0F0F11] border-red-500/35";

  const barColor =
    member.status === "ACTIVE"
      ? "bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.45)]"
      : member.status === "EXPIRING_SOON"
      ? "bg-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.45)]"
      : "bg-red-500";

  return (
    <div className="relative min-h-screen bg-[#0A0A0A] text-zinc-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="pointer-events-none fixed -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#CCFF00]/[0.08] blur-[170px]" />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0A0A0A]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <BrandMark href="/" subtitle="MEMBER PASS" />

          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Live Sync
            </div>

            <button
              type="button"
              onClick={() => void syncMember(true)}
              title="Refresh subscription status"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-[#0F0F11] px-3 py-2 text-xs font-semibold text-zinc-300 transition-all duration-200 hover:border-white/25 hover:bg-white/[0.05] hover:text-white active:scale-[0.97]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? "animate-spin text-[#CCFF00]" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-[#0F0F11] px-3 py-2 text-xs font-semibold text-zinc-300 transition-all duration-200 hover:border-white/25 hover:bg-white/[0.05] hover:text-white active:scale-[0.97]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Club Site</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-[#0F0F11] px-3 py-2 text-xs font-semibold text-zinc-300 transition-all duration-200 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 active:scale-[0.97]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#CCFF00] uppercase">
              Personal Membership Telemetry
            </span>
            <h1 className="mt-1 font-display text-2xl font-black tracking-tight text-white uppercase sm:text-4xl">
              {member.fullName}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Phone className="h-3.5 w-3.5 text-[#CCFF00]" />
                {member.phone}
              </span>
              {member.email && <span>· {member.email}</span>}
              <span className="font-mono text-zinc-500">
                · Today: {formatReadableDate(todayKey)}
              </span>
            </div>
          </div>

          <StatusBadge status={member.status} />
        </div>

        {/* Hero Digital Pass & Countdown */}
        <motion.section
          key={member.updatedAt}
          initial={{ opacity: 0.9, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br p-6 shadow-[0_24px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 ${heroGlow}`}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] font-bold tracking-wider text-zinc-300 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#CCFF00]" />
                {member.planLabel} Plan ·{" "}
                <span className="text-[#CCFF00] tabular-nums">
                  {member.pricePaid} DT
                </span>
              </div>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="font-display text-5xl font-black tracking-tight text-white tabular-nums sm:text-6xl">
                  {member.remainingDays > 0
                    ? member.remainingDays
                    : member.remainingDays === 0
                    ? "0"
                    : Math.abs(member.remainingDays)}
                </span>
                <div>
                  <div className="font-display text-lg font-extrabold text-white uppercase">
                    {member.remainingDays > 1
                      ? "Days Remaining"
                      : member.remainingDays === 1
                      ? "Day Remaining"
                      : member.remainingDays === 0
                      ? "Expires Today"
                      : member.remainingDays === -1
                      ? "Day Expired"
                      : "Days Expired"}
                  </div>
                  <div className="font-mono text-xs text-zinc-400 tabular-nums">
                    {formatCountdownLabel(member.remainingDays)}
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-black/45 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Pass Cycle Progress</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {progressPct}% left
                </span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className={`h-full rounded-full ${barColor}`}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-zinc-400 tabular-nums">
                <span>{formatReadableDate(member.startDate)}</span>
                <span>→</span>
                <span className="text-white">
                  {formatReadableDate(member.endDate)}
                </span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Contextual Alert Banner for Expiring Soon or Expired */}
        {member.status === "EXPIRING_SOON" && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <h2 className="font-display text-sm font-extrabold text-white uppercase">
                  Subscription Expiring Soon
                </h2>
                <p className="mt-1 text-xs text-amber-100/80">
                  Your membership expires on{" "}
                  <span className="font-semibold text-white">
                    {formatReadableDate(member.endDate)}
                  </span>
                  . Visit the front desk to renew for{" "}
                  <span className="font-bold text-[#CCFF00]">50 DT / month</span>{" "}
                  (135 DT / 3 months · 480 DT / year) with zero gap in days.
                </p>
              </div>
            </div>
          </div>
        )}

        {member.status === "EXPIRED" && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-red-500/35 bg-red-500/10 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <div>
                <h2 className="font-display text-sm font-extrabold text-white uppercase">
                  Subscription Expired
                </h2>
                <p className="mt-1 text-xs text-red-100/80">
                  Your pass ended on{" "}
                  <span className="font-semibold text-white">
                    {formatReadableDate(member.endDate)}
                  </span>
                  . Renew at the reception desk starting at{" "}
                  <span className="font-bold text-[#CCFF00]">50 DT / month</span>{" "}
                  and your dashboard will reactivate immediately.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3 Key Telemetry Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
              <CalendarCheck2 className="h-4 w-4 text-[#CCFF00]" />
              Start Date (Date de début)
            </div>
            <div className="mt-3 font-display text-2xl font-black text-white tabular-nums">
              {formatReadableDate(member.startDate)}
            </div>
            <div className="mt-1 font-mono text-xs text-zinc-500 tabular-nums">
              {member.startDate}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
              <CalendarClock className="h-4 w-4 text-[#FF5500]" />
              Expiration Date
            </div>
            <div className="mt-3 font-display text-2xl font-black text-white tabular-nums">
              {formatReadableDate(member.endDate)}
            </div>
            <div className="mt-1 font-mono text-xs text-zinc-500 tabular-nums">
              {member.endDate}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
              <Hourglass className="h-4 w-4 text-emerald-400" />
              Remaining Days
            </div>
            <div className="mt-3 font-display text-2xl font-black text-white tabular-nums">
              {formatCountdownLabel(member.remainingDays)}
            </div>
            <div className="mt-1 text-xs text-zinc-400 tabular-nums">
              Subscription price paid:{" "}
              <span className="font-semibold text-[#CCFF00]">
                {member.pricePaid} DT
              </span>
            </div>
          </div>
        </div>

        {/* Club Access Info */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-5 transition-colors duration-200 hover:border-white/15 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#CCFF00]" />
            <div>
              <div className="text-xs font-bold tracking-wider text-white uppercase">
                Opening Hours
              </div>
              <div className="mt-1 text-xs text-zinc-400 tabular-nums">
                Monday: Closed · Tue–Sun: 10:00 – 21:00
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5500]" />
            <div>
              <div className="text-xs font-bold tracking-wider text-white uppercase">
                ALbaraka GYM · Sidi Alouane 5190
              </div>
              <div className="mt-1 text-xs text-zinc-400">
                Cité Dar Chaabane (9W8W+F9) · +216 53 260 324
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Live Update Toast */}
      <AnimatePresence>
        {syncNotice && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#CCFF00]/45 bg-[#121214]/95 px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#CCFF00]" />
            {syncNotice}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
