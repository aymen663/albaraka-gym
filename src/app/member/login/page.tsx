import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedMemberId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NOINDEX_ROBOTS } from "@/lib/site";
import { MemberLoginView } from "@/components/member/MemberLoginView";

export const metadata: Metadata = {
  title: "Member Login",
  description:
    "Sign in to view your ALbaraka GYM membership pass, start date, expiration date, and remaining days.",
  robots: NOINDEX_ROBOTS,
};

async function MemberLoginGate() {
  await connection();
  const memberId = await getAuthenticatedMemberId();
  if (memberId) {
    const existing = await prisma.member.findUnique({
      where: { id: memberId },
      select: { id: true },
    });
    if (existing) {
      redirect("/member");
    }
  }
  return <MemberLoginView />;
}

export default function MemberLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-sm text-zinc-400">
          Loading member login...
        </div>
      }
    >
      <MemberLoginGate />
    </Suspense>
  );
}
