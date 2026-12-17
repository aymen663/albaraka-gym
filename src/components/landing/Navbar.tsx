"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, ShieldCheck, UserCheck, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const NAV_LINKS = [
  { label: "Programs", href: "#programs" },
  { label: "Location & Hours", href: "#location" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/[0.08] bg-[#0A0A0A]/85 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
          : "bg-gradient-to-b from-[#0A0A0A]/85 to-transparent backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        <BrandMark />

        {/* Visible on both tablet (md) and desktop (lg+) */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-5 md:flex lg:gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-xs font-medium text-zinc-300 transition-colors hover:text-[#CCFF00] lg:text-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex lg:gap-2.5">
          <Link
            href="/member"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-2 text-[11px] font-semibold tracking-wide text-white whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CCFF00]/60 hover:bg-white/[0.1] active:scale-[0.98] lg:gap-2 lg:px-4 lg:text-xs"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#CCFF00]" />
            Member Login
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] font-semibold tracking-wide text-zinc-400 whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06] hover:text-white active:scale-[0.98] lg:gap-2 lg:px-3.5 lg:text-xs"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#FF5500]" />
            Admin Access
          </Link>
          <a
            href="#location"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00] px-4 py-2 text-[11px] font-extrabold tracking-wider text-black uppercase whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d9ff33] hover:shadow-[0_0_24px_rgba(204,255,0,0.35)] active:scale-[0.98] lg:px-5 lg:py-2.5 lg:text-xs"
          >
            Join Now
            <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5] lg:h-4 lg:w-4" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-zinc-200 transition hover:border-[#CCFF00]/40 active:scale-95 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#0D0D0D]/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1.5 px-4 py-5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.05] hover:text-[#CCFF00] active:scale-[0.99]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 space-y-2.5 border-t border-white/[0.08] pt-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/member"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#CCFF00]/35 bg-[#CCFF00]/10 px-3 py-3 text-xs font-semibold text-white transition hover:bg-[#CCFF00]/20 active:scale-[0.98]"
                  >
                    <UserCheck className="h-4 w-4 text-[#CCFF00]" />
                    Member Login
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-3 text-xs font-semibold text-zinc-300 transition hover:border-white/30 hover:text-white active:scale-[0.98]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#FF5500]" />
                    Admin Access
                  </Link>
                </div>
                <a
                  href="#location"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#CCFF00] px-4 py-3 text-xs font-extrabold text-black uppercase transition hover:bg-[#d9ff33] active:scale-[0.98]"
                >
                  Join Now
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
