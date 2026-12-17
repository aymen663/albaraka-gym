"use client";

import { motion } from "framer-motion";
import {
  Clock,
  Compass,
  ExternalLink,
  HelpCircle,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { BUSINESS_INFO } from "@/lib/site";

const LOCAL_FAQ = [
  {
    question: "Where is ALbaraka GYM located in Sidi Alouane, Mahdia?",
    answer:
      "ALbaraka GYM is located at Cité Dar Chaabane, Sidi Alouane 5190 (Plus Code 9W8W+F9 Sidi Alouane), in the Mahdia governorate of Tunisia.",
  },
  {
    question: "What makes it the top salle de sport & salle de musculation in Sidi Alouane?",
    answer:
      "We combine calibrated bodybuilding racks, dumbbells up to 60 kg, cardio machines, CrossFit rigs, and personal training in a high-intensity dark-mode arena.",
  },
  {
    question: "What are ALbaraka GYM's opening hours?",
    answer:
      "Our gym in Sidi Alouane is open Tuesday through Sunday from 10:00 to 21:00 and closed on Mondays.",
  },
  {
    question: "How do I join or track my fitness membership in Mahdia Tunisia?",
    answer:
      "Visit us at Cité Dar Chaabane or call +216 53 260 324. Active members can log in anytime to check start dates, expiration dates, and remaining days.",
  },
];

export function LocationContactSection() {
  return (
    <section
      id="location"
      className="relative border-t border-white/[0.06] bg-[#0D0D0D] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.24em] text-[#FF5500] uppercase">
              <MapPin className="h-3.5 w-3.5" />
              Gym Sidi Alouane · Location & Contact
            </span>
            <h2 className="mt-3 font-display text-3xl font-black tracking-tight text-white uppercase sm:text-4xl">
              Visit ALbaraka GYM Sidi Alouane.
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-zinc-200 md:self-auto">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold">5.0</span>
            <span className="text-zinc-400">
              · Salle de sport · Sidi Alouane, Mahdia
            </span>
          </div>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Opening Hours Glass Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45 }}
            className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/20 sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                <Clock className="h-4 w-4 text-[#CCFF00]" />
                Opening Hours
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00]/15 px-2.5 py-1 text-[11px] font-semibold text-[#CCFF00] tabular-nums">
                {BUSINESS_INFO.hoursSummary}
              </span>
            </div>
            <div className="mt-5 space-y-3.5">
              {BUSINESS_INFO.openingHoursList.map((row) => (
                <div
                  key={row.days}
                  className="flex items-center justify-between border-b border-white/[0.06] pb-3 text-sm last:border-b-0 last:pb-0"
                >
                  <span className="text-zinc-300">{row.days}</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      row.closed
                        ? "rounded-full border border-red-500/30 bg-red-500/12 px-2.5 py-0.5 text-xs text-red-300"
                        : "text-white"
                    }`}
                  >
                    {row.hours}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Address, Plus Code & Direct Phone Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex flex-col justify-between gap-5 rounded-3xl border border-white/[0.08] bg-[#111111] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#CCFF00]/30 sm:p-7"
          >
            <address className="not-italic space-y-4 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#CCFF00]" />
                <div>
                  <div className="font-semibold text-white">
                    {BUSINESS_INFO.streetAddress}, {BUSINESS_INFO.addressLocality}{" "}
                    {BUSINESS_INFO.postalCode}
                  </div>
                  <div className="mt-0.5 text-zinc-400">
                    {BUSINESS_INFO.name} · {BUSINESS_INFO.addressRegion}, Tunisia
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <Compass className="h-4 w-4 shrink-0 text-[#CCFF00]" />
                <span className="font-mono text-xs font-medium text-zinc-200">
                  {BUSINESS_INFO.plusCode}
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <Phone className="h-4 w-4 shrink-0 text-[#FF5500]" />
                <a
                  href={`tel:${BUSINESS_INFO.telephone}`}
                  className="font-mono font-semibold text-white transition hover:text-[#CCFF00] tabular-nums"
                >
                  {BUSINESS_INFO.telephoneDisplay}
                </a>
                <span className="font-mono text-xs text-zinc-500">
                  ({BUSINESS_INFO.localPhoneDisplay})
                </span>
              </div>
            </address>

            <a
              href={BUSINESS_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#CCFF00]/35 bg-[#CCFF00]/12 px-4 py-3 text-xs font-bold text-[#CCFF00] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#CCFF00] hover:text-black active:scale-[0.98] sm:w-fit sm:py-2.5"
            >
              <MapPin className="h-3.5 w-3.5" />
              Open in Google Maps
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </motion.div>
        </div>

        {/* Local SEO Guide & Frequently Asked Questions */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="mt-8 rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#CCFF00] uppercase">
            <HelpCircle className="h-3.5 w-3.5" />
            Fitness Mahdia Tunisia · Local Information
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {LOCAL_FAQ.map((item) => (
              <div
                key={item.question}
                className="rounded-2xl border border-white/[0.06] bg-[#111111] p-5"
              >
                <h3 className="font-display text-sm font-bold text-white sm:text-base">
                  {item.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
