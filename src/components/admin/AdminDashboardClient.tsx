"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Command,
  Download,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { computeDashboardSummary, MemberDTO } from "@/lib/member-dto";
import {
  formatReadableDate,
  PLAN_LIST,
  SubscriptionPlanId,
} from "@/lib/plans";
import { CommandPalette } from "./CommandPalette";
import { DeleteMemberModal } from "./DeleteMemberModal";
import { MemberFormPrefill, MemberModal } from "./MemberModal";
import { MemberTable } from "./MemberTable";
import { FilterTab, OverviewKpis } from "./OverviewKpis";
import { TelemetryStrip } from "./TelemetryStrip";

type SortMode = "URGENCY" | "NEWEST" | "NAME";
type PlanFilter = "ALL" | SubscriptionPlanId;

interface AdminDashboardClientProps {
  initialMembers: MemberDTO[];
  todayKey: string;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? "" : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function AdminDashboardClient({
  initialMembers,
  todayKey,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [members, setMembers] = useState<MemberDTO[]>(initialMembers);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [planFilter, setPlanFilter] = useState<PlanFilter>("ALL");
  const [sortMode, setSortMode] = useState<SortMode>("URGENCY");

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberDTO | null>(null);
  const [prefill, setPrefill] = useState<MemberFormPrefill | null>(null);
  const [deletingMember, setDeletingMember] = useState<MemberDTO | null>(null);
  const [renewingId, setRenewingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  }, []);

  const broadcastMemberSync = useCallback((memberId: string) => {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel("apex_member_sync");
      ch.postMessage({ type: "member-updated", memberId });
      ch.close();
    }
  }, []);

  useEffect(() => {
    function handleShortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const summary = useMemo(() => computeDashboardSummary(members), [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = members.filter((m) => {
      if (activeTab === "ACTIVE" && m.status !== "ACTIVE") return false;
      if (activeTab === "EXPIRING_SOON" && m.status !== "EXPIRING_SOON")
        return false;
      if (activeTab === "EXPIRED" && m.status !== "EXPIRED") return false;
      if (planFilter !== "ALL" && m.plan !== planFilter) return false;

      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        (m.email && m.email.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "NAME") {
        return a.fullName.localeCompare(b.fullName);
      }
      if (sortMode === "NEWEST") {
        return b.createdAt.localeCompare(a.createdAt);
      }
      const rank = (s: MemberDTO["status"]) =>
        s === "EXPIRING_SOON" ? 0 : s === "EXPIRED" ? 1 : 2;
      const diffRank = rank(a.status) - rank(b.status);
      if (diffRank !== 0) return diffRank;
      return a.remainingDays - b.remainingDays;
    });
  }, [members, activeTab, planFilter, searchQuery, sortMode]);

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: "ALL", label: "All Members", count: summary.totalMembers },
    { id: "ACTIVE", label: "Active", count: summary.activeCount },
    {
      id: "EXPIRING_SOON",
      label: "Expiring Soon",
      count: summary.expiringSoonCount,
    },
    { id: "EXPIRED", label: "Expired", count: summary.expiredCount },
  ];

  const openAddModal = useCallback(
    (customPrefill: MemberFormPrefill | null = null) => {
      setEditingMember(null);
      setPrefill(customPrefill);
      setModalOpen(true);
    },
    []
  );

  const openEditModal = useCallback((member: MemberDTO) => {
    setPrefill(null);
    setEditingMember(member);
    setModalOpen(true);
  }, []);

  function handleMemberSaved(saved: MemberDTO, mode: "create" | "edit") {
    setMembers((prev) => {
      if (mode === "create") return [saved, ...prev];
      return prev.map((item) => (item.id === saved.id ? saved : item));
    });
    broadcastMemberSync(saved.id);
    showToast(
      mode === "create"
        ? `Added ${saved.fullName} (PIN: ${saved.accessPin ?? "auto"})`
        : `Updated ${saved.fullName}`
    );
  }

  function handleMemberDeleted(id: string) {
    setMembers((prev) => prev.filter((item) => item.id !== id));
    broadcastMemberSync(id);
    showToast("Member subscription removed");
  }

  async function handleRenew(member: MemberDTO, months: 1 | 3 | 12) {
    setRenewingId(member.id);
    try {
      const res = await fetch(`/api/members/${member.id}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ months }),
      });

      const data = (await res.json()) as {
        member?: MemberDTO;
        error?: string;
      };
      if (!res.ok || !data.member) {
        showToast(data.error || "Renewal failed");
        return;
      }

      setMembers((prev) =>
        prev.map((m) => (m.id === data.member!.id ? data.member! : m))
      );
      broadcastMemberSync(data.member.id);
      showToast(
        `Renewed ${data.member.fullName} (+${months} ${
          months === 1 ? "Month" : "Months"
        } · ${data.member.pricePaid} DT)`
      );
    } catch {
      showToast("Network error during renewal");
    } finally {
      setRenewingId(null);
    }
  }

  const handleExportCsv = useCallback(() => {
    const header = [
      "Full Name",
      "Phone",
      "Email",
      "Plan",
      "Start Date",
      "End Date",
      "Remaining Days",
      "Status",
      "Paid (DT)",
    ];
    const rows = filteredMembers.map((m) =>
      [
        m.fullName,
        m.phone,
        m.email ?? "",
        m.planLabel,
        m.startDate,
        m.endDate,
        m.remainingDays,
        m.status,
        m.pricePaid,
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `albaraka-gym-members-${todayKey}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredMembers.length} member records to CSV`);
  }, [filteredMembers, todayKey, showToast]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarItems: Array<{
    id: FilterTab;
    label: string;
    count: number;
    icon: typeof LayoutDashboard;
    badgeTone?: string;
  }> = [
    {
      id: "ALL",
      label: "All Subscriptions",
      count: summary.totalMembers,
      icon: LayoutDashboard,
    },
    {
      id: "ACTIVE",
      label: "Active Roster",
      count: summary.activeCount,
      icon: Users,
      badgeTone: "text-emerald-300 bg-emerald-500/12 border-emerald-500/25",
    },
    {
      id: "EXPIRING_SOON",
      label: "Expiring Soon",
      count: summary.expiringSoonCount,
      icon: AlertTriangle,
      badgeTone: "text-amber-300 bg-amber-500/15 border-amber-500/30",
    },
    {
      id: "EXPIRED",
      label: "Expired Passes",
      count: summary.expiredCount,
      icon: ShieldAlert,
      badgeTone: "text-red-300 bg-red-500/12 border-red-500/25",
    },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1">
          <BrandMark href="/" subtitle="SAAS CONSOLE" />
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            openAddModal();
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-4 py-2.5 text-xs font-extrabold tracking-wider text-black uppercase shadow-[0_0_24px_rgba(204,255,0,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#daff47] active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 stroke-[2.6]" />
          Add New Member
        </button>

        <div>
          <div className="px-2.5 text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase">
            Subscriptions
          </div>
          <nav className="mt-2 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const selected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                    selected
                      ? "border border-white/12 bg-white/[0.07] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                      : "border border-transparent text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        selected ? "text-[#CCFF00]" : "text-zinc-500"
                      }`}
                    />
                    {item.label}
                  </span>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      item.badgeTone ||
                      "border-white/10 bg-white/[0.05] text-zinc-300"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Workspace Footer */}
      <div className="space-y-3 border-t border-white/[0.07] pt-4">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              Club Floor Live
            </span>
            <span className="font-mono text-[10px] text-zinc-500">
              Tue–Sun · 10:00–21:00
            </span>
          </div>
          <div className="mt-1 font-mono text-[10px] text-zinc-500 tabular-nums">
            Sync date: {formatReadableDate(todayKey)}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px] font-semibold text-zinc-300 transition hover:border-white/20 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px] font-semibold text-zinc-300 transition hover:border-red-500/40 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen bg-[#0A0A0A] text-zinc-100">
      {/* Subtle Ambient Dot Grid & Top Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="pointer-events-none fixed -top-48 right-12 h-96 w-96 rounded-full bg-[#CCFF00]/[0.06] blur-[160px]" />

      {/* Desktop Persistent Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/[0.07] bg-[#0B0B0D]/95 backdrop-blur-xl lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 border-r border-white/10 bg-[#0B0B0D]"
            >
              {SidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right Main Column */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Top Command Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0A0A0A]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="hidden font-semibold text-zinc-500 sm:inline">
                ALBARAKA GYM
              </span>
              <span className="hidden text-zinc-700 sm:inline">/</span>
              <span className="font-semibold text-white">Subscriptions</span>
              <span className="hidden rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-400 tabular-nums md:inline-flex">
                {formatReadableDate(todayKey)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#111113] px-3 py-1.5 text-xs text-zinc-400 transition hover:border-white/20 hover:text-zinc-200"
            >
              <Search className="h-3.5 w-3.5 text-zinc-500" />
              <span className="hidden md:inline">Quick search or command...</span>
              <span className="inline md:hidden">Command</span>
              <kbd className="hidden items-center gap-0.5 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-flex">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => openAddModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#CCFF00] px-3.5 py-2 text-xs font-extrabold tracking-wider text-black uppercase transition hover:bg-[#daff47] lg:hidden"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.6]" />
              Add
            </button>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Page Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-bold tracking-[0.2em] text-[#CCFF00] uppercase">
                Operations & Billing Overview
              </span>
              <h1 className="mt-1 font-display text-2xl font-black tracking-tight text-white uppercase sm:text-3xl">
                Member Subscriptions
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-[#0F0F11] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:text-white active:scale-[0.98]"
              >
                <Download className="h-3.5 w-3.5 text-zinc-400" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => openAddModal()}
                className="hidden items-center gap-2 rounded-xl bg-[#CCFF00] px-4 py-2 text-xs font-extrabold tracking-wider text-black uppercase shadow-[0_0_24px_rgba(204,255,0,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#daff47] active:scale-[0.98] lg:inline-flex"
              >
                <Plus className="h-4 w-4 stroke-[2.6]" />
                Add New Member
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <OverviewKpis
            members={members}
            summary={summary}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
          />

          {/* Analytics & Telemetry Strip */}
          <TelemetryStrip
            members={members}
            summary={summary}
            onSelectTab={setActiveTab}
          />

          {/* Smart Filter & Search Toolbar */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] xl:flex-row xl:items-center">
            <div className="flex flex-wrap items-center gap-1">
              {tabs.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      selected ? "text-black" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="admin-filter-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-[#CCFF00]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                    <span
                      className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                        selected
                          ? "bg-black/15 text-black"
                          : "bg-white/[0.08] text-zinc-300"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name or phone..."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] py-2 pr-8 pl-9 text-xs text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]/70"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value as PlanFilter)}
                aria-label="Filter by subscription plan"
                className="rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs font-medium text-zinc-200 outline-none transition focus:border-[#CCFF00]/70"
              >
                <option value="ALL">All Plans</option>
                {PLAN_LIST.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>

              <div className="relative inline-flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label="Sort members"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] py-2 pr-4 pl-8 text-xs font-medium text-zinc-200 outline-none transition focus:border-[#CCFF00]/70"
                >
                  <option value="URGENCY">Sort: Expiring First</option>
                  <option value="NEWEST">Sort: Recently Added</option>
                  <option value="NAME">Sort: Full Name (A–Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Core Member Table */}
          <MemberTable
            members={filteredMembers}
            renewingId={renewingId}
            onRenew={handleRenew}
            onEdit={openEditModal}
            onDelete={setDeletingMember}
          />
        </main>
      </div>

      {/* Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        members={members}
        onClose={() => setPaletteOpen(false)}
        onAddMember={() => openAddModal()}
        onSelectFilter={setActiveTab}
        onEditMember={openEditModal}
        onExportCsv={handleExportCsv}
      />

      {/* Add / Edit Member Modal */}
      <MemberModal
        open={modalOpen}
        editingMember={editingMember}
        prefill={prefill}
        onClose={() => setModalOpen(false)}
        onSaved={handleMemberSaved}
      />

      {/* Delete Confirmation Modal */}
      <DeleteMemberModal
        member={deletingMember}
        onClose={() => setDeletingMember(null)}
        onDeleted={handleMemberDeleted}
      />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#CCFF00]/40 bg-[#121214]/95 px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#CCFF00]" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
