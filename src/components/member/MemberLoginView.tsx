"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Phone,
  UserCheck,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export function MemberLoginView() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitCredentials(phoneVal: string, pinVal: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/member/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneVal, pin: pinVal }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid phone number or member PIN.");
        return;
      }

      router.push("/member");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitCredentials(phone, pin);
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#0A0A0A] px-4 py-8 text-zinc-100 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="pointer-events-none fixed -top-28 left-1/2 h-80 w-96 -translate-x-1/2 rounded-full bg-[#CCFF00]/10 blur-[160px]" />
      <div className="pointer-events-none fixed right-10 bottom-10 h-64 w-64 rounded-full bg-[#FF5500]/10 blur-[150px]" />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <BrandMark subtitle="MEMBER PORTAL" />
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0F0F11] px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Site
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative z-10 mx-auto my-auto w-full max-w-md py-10"
      >
        <div className="rounded-3xl border border-white/[0.09] bg-[#0F0F11]/95 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-9">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#CCFF00]/30 bg-[#CCFF00]/10 text-[#CCFF00]">
            <UserCheck className="h-6 w-6" />
          </div>

          <div className="mt-5 text-center">
            <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#CCFF00] uppercase">
              Personal Access Pass
            </span>
            <h1 className="mt-2 font-display text-2xl font-black tracking-tight text-white uppercase">
              Member Login
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Sign in with your registered phone number and personal PIN to
              check your subscription countdown.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="member-phone"
                className="mb-2 block text-[11px] font-bold tracking-[0.14em] text-zinc-400 uppercase"
              >
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="member-phone"
                  type="tel"
                  required
                  autoFocus
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+216 XX XXX XXX"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#09090B] py-3 pr-4 pl-11 font-mono text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]/80 focus:ring-1 focus:ring-[#CCFF00]/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="member-pin"
                className="mb-2 block text-[11px] font-bold tracking-[0.14em] text-zinc-400 uppercase"
              >
                Access PIN / Password
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="member-pin"
                  type={showPin ? "text" : "password"}
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter your PIN"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#09090B] py-3 pr-11 pl-11 font-mono text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#CCFF00]/80 focus:ring-1 focus:ring-[#CCFF00]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={showPin ? "Hide PIN" : "Show PIN"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
                >
                  {showPin ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-red-500/35 bg-red-500/12 px-4 py-2.5 text-xs font-medium text-red-300"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3.5 text-xs font-extrabold tracking-wider text-black uppercase shadow-[0_0_24px_rgba(204,255,0,0.2)] transition hover:bg-[#d9ff47] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserCheck className="h-4 w-4" />
              )}
              {loading ? "Signing In..." : "Access My Pass"}
            </button>
          </form>
        </div>
      </motion.div>

      <div className="relative z-10 text-center font-mono text-[11px] text-zinc-600">
        Ask front desk for your PIN if you haven&apos;t set one yet
      </div>
    </div>
  );
}
