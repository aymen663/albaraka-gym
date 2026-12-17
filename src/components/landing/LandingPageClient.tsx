"use client";

import Link from "next/link";
import { ShieldCheck, UserCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { HeroSection } from "@/components/landing/HeroSection";
import { LocationContactSection } from "@/components/landing/LocationContactSection";
import { Navbar } from "@/components/landing/Navbar";
import { ProgramsSection } from "@/components/landing/ProgramsSection";

export function LandingPageClient() {
  function scrollToLocation() {
    const el = document.getElementById("location");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100">
      <Navbar />

      <main>
        <HeroSection />
        <ProgramsSection onSelectProgramInquiry={() => scrollToLocation()} />
        <LocationContactSection />
      </main>

      <footer className="border-t border-white/[0.08] bg-[#070707] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <BrandMark />
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 sm:gap-6">
            <a href="#programs" className="transition-colors hover:text-white">
              Programs
            </a>
            <a href="#location" className="transition-colors hover:text-white">
              Location & Hours
            </a>
            <Link
              href="/member"
              className="inline-flex items-center gap-1.5 text-zinc-300 transition-colors hover:text-[#CCFF00]"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#CCFF00]" />
              Member Login
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-zinc-300 transition-colors hover:text-[#CCFF00]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#FF5500]" />
              Admin Portal
            </Link>
          </div>
          <p className="text-xs text-zinc-500">
            © 2026 ALbaraka GYM · Salle de sport & musculation · Cité Dar Chaabane, Sidi Alouane 5190, Mahdia, Tunisia · +216 53 260 324
          </p>
        </div>
      </footer>
    </div>
  );
}
