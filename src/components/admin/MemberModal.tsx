"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  KeyRound,
  Loader2,
  Lock,
  Shuffle,
  Unlock,
  X,
} from "lucide-react";
import { MemberDTO } from "@/lib/member-dto";
import {
  addMonthsToDateKey,
  computeRemainingDays,
  getLocalTodayDateKey,
  getPlanConfig,
  getSubscriptionStatus,
  PLAN_LIST,
  SubscriptionPlanId,
} from "@/lib/plans";
import { formatCountdownLabel, StatusBadge } from "./StatusBadge";

export interface MemberFormPrefill {
  fullName?: string;
  phone?: string;
  email?: string;
  plan?: SubscriptionPlanId;
  notes?: string;
}

interface MemberModalProps {
  open: boolean;
  editingMember: MemberDTO | null;
  prefill?: MemberFormPrefill | null;
  onClose: () => void;
  onSaved: (member: MemberDTO, mode: "create" | "edit") => void;
}

export function MemberModal({
  open,
  editingMember,
  prefill,
  onClose,
  onSaved,
}: MemberModalProps) {
  const formKey = editingMember
    ? `edit-${editingMember.id}-${editingMember.updatedAt}`
    : `new-${prefill?.fullName ?? "blank"}-${prefill?.plan ?? "default"}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
        >
          <MemberModalForm
            key={formKey}
            editingMember={editingMember}
            prefill={prefill}
            onClose={onClose}
            onSaved={onSaved}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface MemberModalFormProps {
  editingMember: MemberDTO | null;
  prefill?: MemberFormPrefill | null;
  onClose: () => void;
  onSaved: (member: MemberDTO, mode: "create" | "edit") => void;
}

function createClientPin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function MemberModalForm({
  editingMember,
  prefill,
  onClose,
  onSaved,
}: MemberModalFormProps) {
  const initialPlan: SubscriptionPlanId = editingMember
    ? editingMember.plan
    : prefill?.plan ?? "1_MONTH";
  const initialStart = editingMember
    ? editingMember.startDate
    : getLocalTodayDateKey();
  const initialPlanCfg = getPlanConfig(initialPlan);
  const initialAutoEnd = addMonthsToDateKey(initialStart, initialPlanCfg.months);
  const initialEnd = editingMember ? editingMember.endDate : initialAutoEnd;

  const [fullName, setFullName] = useState(
    editingMember ? editingMember.fullName : prefill?.fullName ?? ""
  );
  const [phone, setPhone] = useState(
    editingMember ? editingMember.phone : prefill?.phone ?? ""
  );
  const [email, setEmail] = useState(
    editingMember ? editingMember.email ?? "" : prefill?.email ?? ""
  );
  const [accessPin, setAccessPin] = useState(() =>
    editingMember ? editingMember.accessPin ?? "" : createClientPin()
  );
  const [plan, setPlan] = useState<SubscriptionPlanId>(initialPlan);
  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(initialEnd);
  const [manualEndOverride, setManualEndOverride] = useState(
    Boolean(editingMember && initialEnd !== initialAutoEnd)
  );
  const [pricePaid, setPricePaid] = useState(
    String(editingMember ? editingMember.pricePaid : initialPlanCfg.price)
  );
  const [notes, setNotes] = useState(
    editingMember ? editingMember.notes ?? "" : prefill?.notes ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handlePlanChange(nextPlan: SubscriptionPlanId) {
    const cfg = getPlanConfig(nextPlan);
    setPlan(nextPlan);
    if (!manualEndOverride && startDate) {
      setEndDate(addMonthsToDateKey(startDate, cfg.months));
    }
  }

  function handleStartDateChange(nextStart: string) {
    setStartDate(nextStart);
    if (!manualEndOverride && nextStart) {
      const cfg = getPlanConfig(plan);
      setEndDate(addMonthsToDateKey(nextStart, cfg.months));
    }
  }

  function handleToggleOverride() {
    if (manualEndOverride) {
      const cfg = getPlanConfig(plan);
      setEndDate(addMonthsToDateKey(startDate, cfg.months));
      setManualEndOverride(false);
    } else {
      setManualEndOverride(true);
    }
  }

  const previewRemainingDays =
    endDate && /^\d{4}-\d{2}-\d{2}$/.test(endDate)
      ? computeRemainingDays(endDate)
      : 0;
  const previewStatus = getSubscriptionStatus(previewRemainingDays);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const parsedPrice = Number(pricePaid);
      const resolvedPrice =
        pricePaid.trim() !== "" && Number.isFinite(parsedPrice) && parsedPrice >= 0
          ? Math.round(parsedPrice)
          : getPlanConfig(plan).price;

      const payload = {
        fullName,
        phone,
        email: email.trim() || null,
        accessPin: accessPin.trim() || undefined,
        plan,
        startDate,
        endDate,
        pricePaid: resolvedPrice,
        notes: notes.trim() || null,
      };

      const isEdit = Boolean(editingMember);
      const url = isEdit
        ? `/api/members/${editingMember!.id}`
        : "/api/members";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        member?: MemberDTO;
        error?: string;
      };

      if (!res.ok || !data.member) {
        setError(data.error || "Failed to save member.");
        return;
      }

      onSaved(data.member, isEdit ? "edit" : "create");
      onClose();
    } catch {
      setError("Network error while saving member.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 12 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      onClick={(e) => e.stopPropagation()}
      className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-[#121212] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5 sm:px-7">
        <div>
          <span className="text-[11px] font-bold tracking-[0.2em] text-[#CCFF00] uppercase">
            {editingMember ? "Edit Subscription" : "New Registration"}
          </span>
          <h2 className="mt-1 font-display text-xl font-black text-white uppercase">
            {editingMember ? "Update Member Pass" : "Add New Member"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-zinc-300 transition hover:bg-white hover:text-black"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Member Full Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Sami Bouazizi"
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Phone Number *
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+216 24 000 000"
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Email (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@email.com"
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Price Paid (DT)
            </label>
            <input
              type="number"
              min={0}
              required
              value={pricePaid}
              onChange={(e) => setPricePaid(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white tabular-nums outline-none transition focus:border-[#CCFF00]"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-1">
              <label className="flex items-center gap-1 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                <KeyRound className="h-3 w-3 text-[#CCFF00]" />
                Login PIN
              </label>
              <button
                type="button"
                onClick={() => setAccessPin(createClientPin())}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#CCFF00] transition hover:bg-white/20"
              >
                <Shuffle className="h-2.5 w-2.5" />
                Auto
              </button>
            </div>
            <input
              type="text"
              minLength={4}
              value={accessPin}
              onChange={(e) => setAccessPin(e.target.value)}
              placeholder="Auto (4+ chars)"
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 font-mono text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]"
            />
          </div>
        </div>

        {/* Subscription Plan Picker */}
        <div>
          <label className="mb-2 block text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            Subscription Plan
          </label>
          <div className="grid grid-cols-3 gap-3">
            {PLAN_LIST.map((item) => {
              const selected = plan === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePlanChange(item.id)}
                  className={`rounded-2xl border px-3 py-3 text-center transition ${
                    selected
                      ? "border-[#CCFF00] bg-[#CCFF00]/12 text-white shadow-[0_0_20px_rgba(204,255,0,0.12)]"
                      : "border-white/10 bg-[#0A0A0A] text-zinc-400 hover:border-white/25"
                  }`}
                >
                  <div className="text-xs font-bold text-white">{item.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dates & Auto-Calculate / Override */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              <Calendar className="h-3.5 w-3.5 text-[#CCFF00]" />
              Start Date (Date de début)
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white tabular-nums outline-none transition focus:border-[#CCFF00]"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                End Date (Date d&apos;expiration)
              </label>
              <button
                type="button"
                onClick={handleToggleOverride}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                  manualEndOverride
                    ? "bg-[#FF5500]/20 text-[#FF7A33]"
                    : "bg-white/10 text-zinc-300 hover:bg-white/20"
                }`}
              >
                {manualEndOverride ? (
                  <>
                    <Unlock className="h-2.5 w-2.5" />
                    Manual
                  </>
                ) : (
                  <>
                    <Lock className="h-2.5 w-2.5" />
                    Auto
                  </>
                )}
              </button>
            </div>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => {
                setManualEndOverride(true);
                setEndDate(e.target.value);
              }}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums outline-none transition ${
                manualEndOverride
                  ? "border-[#FF5500]/50 bg-[#0A0A0A] text-white focus:border-[#FF5500]"
                  : "border-white/10 bg-[#0D0D0D] text-zinc-200 focus:border-[#CCFF00]"
              }`}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Program focus, locker info, or payment note..."
            className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]"
          />
        </div>

        {/* Live Status Preview */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
          <div className="text-xs text-zinc-400">
            Calculated Countdown:{" "}
            <span className="font-semibold text-white tabular-nums">
              {formatCountdownLabel(previewRemainingDays)}
            </span>
          </div>
          <StatusBadge status={previewStatus} />
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/12 px-4 py-2.5 text-xs font-medium text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.08] active:scale-[0.98] sm:w-auto"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-6 py-2.5 text-xs font-extrabold tracking-wider text-black uppercase transition hover:bg-[#d9ff47] active:scale-[0.98] disabled:opacity-60 sm:w-auto"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editingMember ? "Save Changes" : "Create Member"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
