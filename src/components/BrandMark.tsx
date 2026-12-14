"use client";

import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  subtitle?: string;
}

export function BrandMark({
  href = "/",
  subtitle = "SALLE DE GYM · SIDI ALOUANE",
}: BrandMarkProps) {
  return (
    <Link href={href} className="group inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#141414] shadow-[0_0_24px_rgba(204,255,0,0.12)] transition-all duration-300 group-hover:scale-105 group-hover:border-[#CCFF00]/50 sm:h-10 sm:w-10">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 text-[#CCFF00] sm:h-5 sm:w-5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3L4 20H8.2L12 11.4L15.8 20H20L12 3Z"
            fill="currentColor"
          />
          <path
            d="M9.4 15.8H14.6"
            stroke="#FF5500"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-sm font-black tracking-[0.1em] text-white sm:text-base sm:tracking-[0.14em]">
          ALBARAKA <span className="text-[#CCFF00]">GYM</span>
        </span>
        <span className="mt-1 text-[9px] font-semibold tracking-[0.16em] text-zinc-400 uppercase sm:text-[10px] sm:tracking-[0.22em]">
          {subtitle}
        </span>
      </div>
    </Link>
  );
}
