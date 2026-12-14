"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Download,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { MemberDTO } from "@/lib/member-dto";
import { FilterTab } from "./OverviewKpis";
import { formatCountdownLabel, StatusBadge } from "./StatusBadge";

interface CommandPaletteProps {
  open: boolean;
  members: MemberDTO[];
  onClose: () => void;
  onAddMember: () => void;
  onSelectFilter: (tab: FilterTab) => void;
  onEditMember: (member: MemberDTO) => void;
  onExportCsv: () => void;
}

export function CommandPalette({
  open,
  members,
  onClose,
  onAddMember,
  onSelectFilter,
  onEditMember,
  onExportCsv,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          onClose();
        }
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const matchingMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members.slice(0, 5);
    return members
      .filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q) ||
          m.planLabel.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [members, query]);

  const filteredActions = useMemo(() => {
    const actions = [
      {
        id: "add",
        label: "Register New Gym Member",
        shortcut: "N",
        icon: Plus,
        accent: "text-[#CCFF00]",
        run: () => {
          onClose();
          onAddMember();
        },
      },
      {
        id: "expiring",
        label: "Filter: Expiring Soon (≤ 5 Days)",
        shortcut: "2",
        icon: AlertTriangle,
        accent: "text-amber-300",
        run: () => {
          onSelectFilter("EXPIRING_SOON");
          onClose();
        },
      },
      {
        id: "expired",
        label: "Filter: Expired Subscriptions",
        shortcut: "3",
        icon: ShieldAlert,
        accent: "text-red-400",
        run: () => {
          onSelectFilter("EXPIRED");
          onClose();
        },
      },
      {
        id: "all",
        label: "Show All Roster Members",
        shortcut: "1",
        icon: Users,
        accent: "text-emerald-300",
        run: () => {
          onSelectFilter("ALL");
          onClose();
        },
      },
      {
        id: "export",
        label: "Export Current Roster as CSV",
        shortcut: "E",
        icon: Download,
        accent: "text-zinc-300",
        run: () => {
          onExportCsv();
          onClose();
        },
      },
    ];
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [query, onClose, onAddMember, onSelectFilter, onExportCsv]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#121214] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search members by name, phone, or run a command..."
                className="w-full bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-md p-1 text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
                  ESC
                </kbd>
              )}
            </div>

            {/* Results Body */}
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {filteredActions.length > 0 && (
                <div className="mb-2">
                  <div className="px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-zinc-500 uppercase">
                    Commands
                  </div>
                  <div className="space-y-0.5">
                    {filteredActions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <button
                          key={action.id}
                          type="button"
                          onClick={action.run}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/[0.06] hover:text-white"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className={`h-4 w-4 ${action.accent}`} />
                            {action.label}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-zinc-600" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-zinc-500 uppercase">
                  Members ({matchingMembers.length})
                </div>
                {matchingMembers.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-zinc-500">
                    No matching members for &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-0.5">
                    {matchingMembers.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditMember(member);
                        }}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-semibold text-white">
                              {member.fullName}
                            </span>
                            <span className="text-[11px] text-zinc-500 tabular-nums">
                              {member.phone}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-zinc-400 tabular-nums">
                            {member.planLabel} ·{" "}
                            {formatCountdownLabel(member.remainingDays)}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <StatusBadge status={member.status} />
                          <Pencil className="h-3.5 w-3.5 text-zinc-500 opacity-0 transition group-hover:opacity-100" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
