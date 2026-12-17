"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Clock,
  Dumbbell,
  Flame,
  Sparkles,
  Target,
  X,
} from "lucide-react";

export interface ProgramItem {
  id: string;
  title: string;
  subtitle: string;
  accent: "lime" | "orange";
  image?: string;
  intensity: string;
  schedule: string;
  summary: string;
  highlights: string[];
  equipment: string;
}

const PROGRAMS: ProgramItem[] = [
  {
    id: "bodybuilding",
    title: "Bodybuilding",
    subtitle: "Salle de Musculation Sidi Alouane · Hypertrophy",
    accent: "lime",
    image: "/images/program-bodybuilding.jpg",
    intensity: "High Load · Progressive",
    schedule: "Tue–Sun · Open Floor 10:00 – 21:00",
    summary:
      "Precision plate-loaded biomechanics, competition power racks, dumbbells up to 60 kg, and dedicated posing & isolation zones.",
    highlights: [
      "Calibrated Olympic barbells & competition benches",
      "Plate-loaded Panatta & Hammer Strength biomechanics",
      "Dedicated hypertrophy split & strength periodization",
    ],
    equipment: "8 Squat Racks · 60 kg Dumbbells · Cable Towers",
  },
  {
    id: "cardio",
    title: "Cardio",
    subtitle: "Fitness Mahdia Tunisia · VO2 Max Engine",
    accent: "orange",
    image: "/images/program-cardio.jpg",
    intensity: "Zone 2–5 Conditioning",
    schedule: "Tue–Sun · Classes 10:30 · 15:00 · 19:00",
    summary:
      "High-output endurance deck outfitted with Concept2 rowers, SkiErgs, curved sprint treadmills, and Assault air bikes.",
    highlights: [
      "Heart-rate telemetry synced interval sessions",
      "Low-impact endurance recovery & sprint blocks",
      "Sweat-lab temperature & ventilation optimization",
    ],
    equipment: "Concept2 Rowers · SkiErgs · Air Bikes · Sled Turf",
  },
  {
    id: "crossfit",
    title: "CrossFit",
    subtitle: "MetCon, Rig & Olympic Lifting",
    accent: "lime",
    image: "/images/program-crossfit.jpg",
    intensity: "Max Effort · Team WOD",
    schedule: "Tue–Sun · WODs Hourly 10:00 – 20:00",
    summary:
      "Coach-led functional training blending Olympic weightlifting, gymnastics rig work, kettlebell complexes, and competitive pacing.",
    highlights: [
      "18-meter competition turf & matte pull-up rig",
      "Small-group 14-athlete coaching cap per WOD",
      "Technical snatch & clean-and-jerk clinics weekly",
    ],
    equipment: "Competition Bumper Plates · Kettlebells · Plyo Boxes",
  },
  {
    id: "personal-training",
    title: "Personal Training",
    subtitle: "1-on-1 Coaching · Gym Sidi Alouane",
    accent: "orange",
    intensity: "Tailored · Precision 1:1",
    schedule: "Tue–Sun · By Appointment (10:00 – 21:00)",
    summary:
      "Dedicated performance coach designing your weekly split, movement mechanics, InBody composition scans, and nutrition macros.",
    highlights: [
      "Bi-weekly InBody composition & strength profiling",
      "Custom meso-cycles built around your schedule",
      "Video bar-path analysis & injury-prevention mobility",
    ],
    equipment: "Private Coaching Bay · Force Plates · InBody Analyzer",
  },
];

interface ProgramsSectionProps {
  onSelectProgramInquiry: (programTitle: string) => void;
}

export function ProgramsSection({
  onSelectProgramInquiry,
}: ProgramsSectionProps) {
  const [activeProgram, setActiveProgram] = useState<ProgramItem | null>(null);

  return (
    <section id="programs" className="relative py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.24em] text-[#CCFF00] uppercase">
              <Dumbbell className="h-3.5 w-3.5" />
              Training Disciplines · Fitness Mahdia Tunisia
            </span>
            <h2 className="mt-3 font-display text-3xl font-black tracking-tight text-white uppercase sm:text-4xl lg:text-5xl">
              Musculation, Cardio & CrossFit.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Engineered as a premier salle de sport and salle de musculation in
            Sidi Alouane, Mahdia. Click any discipline to inspect daily windows,
            equipment specs, and coaching structure.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PROGRAMS.map((program, idx) => {
            const isLime = program.accent === "lime";
            return (
              <motion.article
                key={program.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                onClick={() => setActiveProgram(program)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveProgram(program);
                  }
                }}
                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111111] transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99] ${
                  isLime
                    ? "hover:border-[#CCFF00]/55 hover:shadow-[0_16px_48px_rgba(204,255,0,0.12)]"
                    : "hover:border-[#FF5500]/55 hover:shadow-[0_16px_48px_rgba(255,85,0,0.14)]"
                }`}
              >
                {/* Media / Telemetry Visual Header */}
                <div className="relative h-64 w-full overflow-hidden sm:h-72">
                  {program.image ? (
                    <Image
                      src={program.image}
                      alt={`${program.title} training zone at ALbaraka GYM Sidi Alouane`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <PersonalTrainingVisual />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/35 to-transparent" />

                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider uppercase backdrop-blur-md ${
                        isLime
                          ? "border-[#CCFF00]/35 bg-[#CCFF00]/15 text-[#CCFF00]"
                          : "border-[#FF5500]/35 bg-[#FF5500]/15 text-[#FF7A33]"
                      }`}
                    >
                      <Flame className="h-3 w-3" />
                      {program.intensity}
                    </span>

                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#CCFF00] group-hover:text-black">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="relative p-6 sm:p-7">
                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                    <Clock className="h-3.5 w-3.5 text-zinc-500" />
                    {program.schedule}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white uppercase">
                    {program.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                    {program.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                    {program.summary}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
                    <span className="text-xs text-zinc-400">
                      {program.equipment}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider transition-transform duration-200 group-hover:translate-x-1 ${
                        isLime ? "text-[#CCFF00]" : "text-[#FF7A33]"
                      }`}
                    >
                      Inspect →
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Interactive Program Modal */}
      <AnimatePresence>
        {activeProgram && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProgram(null)}
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md sm:items-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[#121212] shadow-2xl"
            >
              <div className="relative h-52 w-full overflow-hidden">
                {activeProgram.image ? (
                  <Image
                    src={activeProgram.image}
                    alt={`${activeProgram.title} training program at ALbaraka GYM`}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <PersonalTrainingVisual />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/40 to-transparent" />
                <button
                  type="button"
                  onClick={() => setActiveProgram(null)}
                  aria-label="Close program details"
                  className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#CCFF00]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-[#CCFF00] uppercase">
                    {activeProgram.intensity}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-300">
                    {activeProgram.schedule}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-3xl font-black tracking-tight text-white uppercase">
                  {activeProgram.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {activeProgram.summary}
                </p>

                <ul className="mt-6 space-y-2.5">
                  {activeProgram.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-zinc-200"
                    >
                      <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#CCFF00]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <span className="text-xs text-zinc-400">
                    {activeProgram.equipment}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const title = activeProgram.title;
                      setActiveProgram(null);
                      onSelectProgramInquiry(title);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#CCFF00] px-5 py-2.5 text-xs font-extrabold tracking-wider text-black uppercase transition hover:bg-[#d9ff33]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Visit The Arena
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function PersonalTrainingVisual() {
  const bars = [42, 58, 52, 74, 68, 86, 82, 95, 91, 100];
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#161616] via-[#0e0e0e] to-[#1a110a] p-6">
      <div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-[#FF5500]/20 blur-[70px]" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-[#CCFF00]/15 blur-[70px]" />

      <div className="relative z-10 mt-9 flex items-center justify-between rounded-2xl border border-white/10 bg-black/50 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5500]/15 text-[#FF5500]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              12-Week Strength Progression
            </div>
            <div className="font-display text-sm font-bold text-white tabular-nums">
              +28.4% Peak Force Output
            </div>
          </div>
        </div>
        <span className="rounded-full bg-[#CCFF00]/15 px-2.5 py-1 text-[10px] font-bold text-[#CCFF00] uppercase">
          1:1 Coach
        </span>
      </div>

      <div className="relative z-10 mt-4 flex h-24 items-end gap-2 px-1">
        {bars.map((height, i) => (
          <div
            key={i}
            style={{ height: `${height}%` }}
            className={`flex-1 rounded-t-md transition-all duration-500 ${
              i >= 7
                ? "bg-gradient-to-t from-[#FF5500] to-[#CCFF00]"
                : "bg-white/15 group-hover:bg-white/25"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
