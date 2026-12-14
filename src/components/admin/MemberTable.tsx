"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Pencil,
  Phone,
  RotateCw,
  Trash2,
} from "lucide-react";
import { MemberDTO } from "@/lib/member-dto";
import { formatReadableDate } from "@/lib/plans";
import { formatCountdownLabel, StatusBadge } from "./StatusBadge";

interface MemberTableProps {
  members: MemberDTO[];
  renewingId: string | null;
  onRenew: (member: MemberDTO, months: 1 | 3 | 12) => void;
  onEdit: (member: MemberDTO) => void;
  onDelete: (member: MemberDTO) => void;
}

const RENEW_DURATIONS: Array<{ months: 1 | 3 | 12; label: string; dt: string }> = [
  { months: 1, label: "+1M", dt: "50 DT" },
  { months: 3, label: "+3M", dt: "135 DT" },
  { months: 12, label: "+1Y", dt: "480 DT" },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getCountdownBarPercent(member: MemberDTO): number {
  if (member.remainingDays <= 0) return 0;
  return Math.min(
    100,
    Math.max(6, Math.round((member.remainingDays / member.totalDays) * 100))
  );
}

function getCountdownBarColor(member: MemberDTO): string {
  if (member.status === "ACTIVE") return "bg-emerald-400";
  if (member.status === "EXPIRING_SOON") return "bg-amber-400";
  return "bg-red-500";
}

export function MemberTable({
  members,
  renewingId,
  onRenew,
  onEdit,
  onDelete,
}: MemberTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedPinIds, setRevealedPinIds] = useState<Record<string, boolean>>({});

  function togglePinReveal(id: string) {
    setRevealedPinIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleCopyPhone(id: string, phone: string) {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  if (members.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F11] px-6 py-16 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <p className="font-display text-base font-bold text-white uppercase">
          No matching members found
        </p>
        <p className="mt-1.5 text-xs text-zinc-400">
          Try clearing your search query, switching plan filter, or choosing
          another status tab.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Linear/Vercel Data Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F11] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.02] text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
                <th className="px-5 py-3.5">Member Full Name</th>
                <th className="px-4 py-3.5">Phone Number</th>
                <th className="px-4 py-3.5">Subscription Plan</th>
                <th className="px-4 py-3.5">
                  Start Date
                  <span className="block text-[10px] font-normal tracking-normal text-zinc-500 normal-case">
                    Date de début
                  </span>
                </th>
                <th className="px-4 py-3.5">
                  End Date
                  <span className="block text-[10px] font-normal tracking-normal text-zinc-500 normal-case">
                    Date d&apos;expiration
                  </span>
                </th>
                <th className="px-4 py-3.5">Remaining Days</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-sm">
              <AnimatePresence initial={false}>
                {members.map((member) => {
                  const isRenewing = renewingId === member.id;
                  const pct = getCountdownBarPercent(member);

                  return (
                    <motion.tr
                      key={member.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="group transition-colors hover:bg-white/[0.025]"
                    >
                      {/* Full Name */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-[11px] font-extrabold ${
                              member.status === "ACTIVE"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                : member.status === "EXPIRING_SOON"
                                ? "border-amber-500/35 bg-amber-500/12 text-amber-300"
                                : "border-red-500/30 bg-red-500/10 text-red-300"
                            }`}
                          >
                            {getInitials(member.fullName)}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-white">
                              {member.fullName}
                            </div>
                            <div className="truncate text-[11px] text-zinc-500">
                              <span className="font-mono font-medium text-zinc-400 tabular-nums">
                                {`${member.pricePaid} DT`}
                              </span>
                              {" · "}
                              {member.notes || member.email || "Standard pass"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Phone & Member Login PIN */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300 tabular-nums">
                          <span>{member.phone}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(member.id, member.phone)}
                            title="Copy phone number"
                            className="rounded-md p-1 text-zinc-500 opacity-0 transition group-hover:opacity-100 hover:bg-white/10 hover:text-white"
                          >
                            {copiedId === member.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        {member.accessPin && (
                          <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                            <KeyRound className="h-3 w-3 text-zinc-600" />
                            <span>
                              PIN:{" "}
                              <span className="text-zinc-300">
                                {revealedPinIds[member.id]
                                  ? member.accessPin
                                  : "••••"}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePinReveal(member.id)}
                              aria-label={
                                revealedPinIds[member.id]
                                  ? "Hide member PIN"
                                  : "Show member PIN"
                              }
                              className="rounded p-0.5 text-zinc-500 transition hover:bg-white/10 hover:text-white"
                            >
                              {revealedPinIds[member.id] ? (
                                <EyeOff className="h-3 w-3" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Subscription Plan (no price) */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs font-semibold text-zinc-200">
                          {member.planLabel}
                        </span>
                      </td>

                      {/* Start Date */}
                      <td className="px-4 py-3.5 font-mono text-xs text-zinc-400 whitespace-nowrap tabular-nums">
                        {formatReadableDate(member.startDate)}
                      </td>

                      {/* End Date */}
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-white whitespace-nowrap tabular-nums">
                        {formatReadableDate(member.endDate)}
                      </td>

                      {/* Countdown */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="w-28">
                          <div
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              member.status === "ACTIVE"
                                ? "text-emerald-300"
                                : member.status === "EXPIRING_SOON"
                                ? "text-amber-300"
                                : "text-red-400"
                            }`}
                          >
                            {formatCountdownLabel(member.remainingDays)}
                          </div>
                          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full rounded-full transition-all duration-500 ${getCountdownBarColor(
                                member
                              )}`}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={member.status} />
                      </td>

                      {/* Quick Actions */}
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <div className="inline-flex items-center rounded-xl border border-[#CCFF00]/25 bg-[#CCFF00]/[0.05] p-0.5">
                            <span className="inline-flex items-center gap-1 px-2 text-[10px] font-bold tracking-wider text-[#CCFF00] uppercase">
                              {isRenewing ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <RotateCw className="h-3 w-3" />
                              )}
                              Renew
                            </span>
                            {RENEW_DURATIONS.map((dur) => (
                              <button
                                key={dur.months}
                                type="button"
                                disabled={isRenewing}
                                title={`Renew subscription by ${dur.months} month${
                                  dur.months > 1 ? "s" : ""
                                } (${dur.dt})`}
                                onClick={() => onRenew(member, dur.months)}
                                className="rounded-lg px-2 py-1 font-mono text-[11px] font-bold text-zinc-200 transition-all duration-150 hover:bg-[#CCFF00] hover:text-black active:scale-95 disabled:opacity-50"
                              >
                                {dur.label}
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => onEdit(member)}
                            title="Edit member"
                            aria-label={`Edit ${member.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-all duration-150 hover:border-white/25 hover:bg-white/[0.08] hover:text-white active:scale-95"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete(member)}
                            title="Delete member"
                            aria-label={`Delete ${member.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/[0.05] text-red-400 transition-all duration-150 hover:border-red-500/50 hover:bg-red-500/15 active:scale-95"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Card Grid (1 col on phone, 2 cols on tablet) */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:hidden">
        {members.map((member) => {
          const isRenewing = renewingId === member.id;
          return (
            <motion.div
              key={member.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#0F0F11] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:border-white/15"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-xs font-extrabold text-white">
                    {getInitials(member.fullName)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">
                      {member.fullName}
                    </div>
                    <a
                      href={`tel:${member.phone}`}
                      className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-zinc-400 transition hover:text-[#CCFF00] tabular-nums"
                    >
                      <Phone className="h-3 w-3" />
                      {member.phone}
                    </a>
                    {member.accessPin && (
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                        <KeyRound className="h-3 w-3 text-zinc-600" />
                        <span>
                          PIN:{" "}
                          <span className="text-zinc-300">
                            {revealedPinIds[member.id]
                              ? member.accessPin
                              : "••••"}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => togglePinReveal(member.id)}
                          aria-label={
                            revealedPinIds[member.id]
                              ? "Hide member PIN"
                              : "Show member PIN"
                          }
                          className="rounded p-0.5 text-zinc-500 transition hover:bg-white/10 hover:text-white"
                        >
                          {revealedPinIds[member.id] ? (
                            <EyeOff className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <StatusBadge status={member.status} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-black/40 p-3 text-xs">
                <div>
                  <span className="text-[11px] text-zinc-500">Plan</span>
                  <div className="mt-0.5 font-semibold text-white">
                    {member.planLabel}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-500">Countdown</span>
                  <div
                    className={`mt-0.5 font-mono font-bold tabular-nums ${
                      member.status === "ACTIVE"
                        ? "text-emerald-300"
                        : member.status === "EXPIRING_SOON"
                        ? "text-amber-300"
                        : "text-red-400"
                    }`}
                  >
                    {formatCountdownLabel(member.remainingDays)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-500">Start Date</span>
                  <div className="mt-0.5 font-mono text-zinc-300 tabular-nums">
                    {formatReadableDate(member.startDate)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-500">End Date</span>
                  <div className="mt-0.5 font-mono font-medium text-white tabular-nums">
                    {formatReadableDate(member.endDate)}
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-xl border border-[#CCFF00]/25 bg-[#CCFF00]/[0.05] p-1">
                  <span className="inline-flex items-center gap-1 px-2 text-[10px] font-bold text-[#CCFF00] uppercase">
                    {isRenewing ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <RotateCw className="h-3 w-3" />
                    )}
                    Renew
                  </span>
                  {RENEW_DURATIONS.map((dur) => (
                    <button
                      key={dur.months}
                      type="button"
                      disabled={isRenewing}
                      onClick={() => onRenew(member, dur.months)}
                      className="rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-zinc-200 transition-all duration-150 hover:bg-[#CCFF00] hover:text-black active:scale-95 disabled:opacity-50"
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(member)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08] active:scale-95"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(member)}
                    aria-label={`Delete ${member.fullName}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-red-400 transition hover:border-red-500/50 hover:bg-red-500/20 active:scale-95"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}
