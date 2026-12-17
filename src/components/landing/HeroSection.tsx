"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Flame, Play, Zap } from "lucide-react";

const FACILITY_PILLARS = [
  { label: "Open Tue–Sun", value: "10:00 – 21:00" },
  { label: "Gym Sidi Alouane", value: "Mahdia, Tunisia" },
];

export function HeroSection() {
  return (
    <section className="relative flex min-h-[86svh] items-center overflow-hidden pt-16 sm:min-h-[92vh] sm:pt-20">
      {/* Background photographic canvas */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-gym.jpg"
          alt="ALbaraka GYM salle de musculation et fitness à Cité Dar Chaabane, Sidi Alouane"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-[#0A0A0A]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/65" />
        <div className="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-[#CCFF00]/12 blur-[140px]" />
        <div className="pointer-events-none absolute right-0 bottom-1/4 h-80 w-80 rounded-full bg-[#FF5500]/12 blur-[140px]" />
      </div>

      {/* Subtle architectural grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#CCFF00] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#CCFF00]" />
            </span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#CCFF00] uppercase">
              Salle de Sport Sidi Alouane · Cité Dar Chaabane 5190
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: "easeOut" }}
            className="mt-6 font-display text-4xl leading-[0.98] font-black tracking-tight text-white uppercase sm:text-6xl lg:text-7xl"
          >
            Forge Your Peak.
            <span className="mt-2 block bg-gradient-to-r from-[#CCFF00] via-[#e4ff66] to-[#FF5500] bg-clip-text text-transparent">
              ALbaraka GYM Sidi Alouane.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: "easeOut" }}
            className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg"
          >
            Votre{" "}
            <strong className="font-semibold text-white">
              salle de sport et salle de musculation à Sidi Alouane
            </strong>{" "}
            (Cité Dar Chaabane, Mahdia, Tunisia). Built for strength and fitness
            athletes with calibrated bodybuilding stations, cardio decks,
            CrossFit rigs, and bespoke 1-on-1 personal training.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: "easeOut" }}
            className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
          >
            <a
              href="#location"
              className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#CCFF00] px-7 py-4 text-sm font-extrabold tracking-wider text-black uppercase shadow-[0_0_32px_rgba(204,255,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#daff47] hover:shadow-[0_0_40px_rgba(204,255,0,0.45)] active:scale-[0.98] sm:w-auto"
            >
              <Zap className="h-4 w-4 fill-black" />
              Join Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>

            <a
              href="#programs"
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF5500]/60 hover:bg-white/[0.08] active:scale-[0.98] sm:w-auto"
            >
              <Play className="h-4 w-4 text-[#FF5500] transition-transform group-hover:scale-110" />
              Explore Programs
            </a>
          </motion.div>

          {/* Architectural facility metrics */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.34, ease: "easeOut" }}
            className="mt-10 grid max-w-lg grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-black/55 p-4 backdrop-blur-xl transition-colors duration-200 hover:border-white/20 sm:mt-14 sm:grid-cols-2 sm:gap-6 sm:p-5"
          >
            {FACILITY_PILLARS.map((item) => (
              <div
                key={item.label}
                className="border-t border-white/10 pt-3 first:border-t-0 first:pt-0 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4 sm:first:border-l-0 sm:first:pl-0"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  <Flame className="h-3 w-3 text-[#FF5500]" />
                  {item.label}
                </div>
                <div className="mt-1 font-display text-lg font-extrabold tracking-tight text-white tabular-nums sm:text-xl">
                  {item.value}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
