"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertOctagon, Loader2, Trash2 } from "lucide-react";
import { MemberDTO } from "@/lib/member-dto";

interface DeleteMemberModalProps {
  member: MemberDTO | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
}

export function DeleteMemberModal({
  member,
  onClose,
  onDeleted,
}: DeleteMemberModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (!member) return;
    setError(null);
    setDeleting(true);

    try {
      const res = await fetch(`/api/members/${member.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Failed to delete member.");
        return;
      }
      onDeleted(member.id);
      onClose();
    } catch {
      setError("Network error while deleting member.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-red-500/25 bg-[#121212] p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/12 text-red-400">
              <AlertOctagon className="h-6 w-6" />
            </div>

            <h3 className="mt-4 font-display text-lg font-extrabold text-white uppercase">
              Delete Member Record
            </h3>
            <p className="mt-2 text-sm text-zinc-400">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-white">{member.fullName}</span>{" "}
              ({member.planLabel})? This action cannot be undone.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/35 bg-red-500/12 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.08]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-red-600 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Delete
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
