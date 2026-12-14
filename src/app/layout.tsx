import type { Metadata } from "next";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/montserrat/latin-600.css";
import "@fontsource/montserrat/latin-700.css";
import "@fontsource/montserrat/latin-800.css";
import "@fontsource/montserrat/latin-900.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "ALbaraka GYM | Salle de Gym · Sidi Alouane",
  description:
    "ALbaraka GYM — Salle de gym à Cité Dar Chaabane, Sidi Alouane 5190. Musculation, Cardio, CrossFit, Personal Training et suivi des abonnements en temps réel.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="dark h-full antialiased">
      <body className="min-h-full bg-[#0A0A0A] text-zinc-100 selection:bg-[#CCFF00] selection:text-black">
        {children}
      </body>
    </html>
  );
}
