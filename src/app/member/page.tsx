import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedMemberId } from "@/lib/auth";
import { serializeMember } from "@/lib/member-serializer";
import { getLocalTodayDateKey } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { NOINDEX_ROBOTS } from "@/lib/site";
import { MemberDashboardClient } from "@/components/member/MemberDashboardClient";

export const metadata: Metadata = {
  title: "Member Pass",
  robots: NOINDEX_ROBOTS,
};

async function MemberDashboardLoader() {
  await connection();
  const memberId = await getAuthenticatedMemberId();
  if (!memberId) {
    redirect("/member/login");
  }

  const row = await prisma.member.findUnique({ where: { id: memberId } });
  if (!row) {
    redirect("/member/login");
  }

  const todayKey = getLocalTodayDateKey();
  const initialMember = serializeMember(row, todayKey, false);

  return (
    <MemberDashboardClient
      initialMember={initialMember}
      todayKey={todayKey}
    />
  );
}

export default function MemberPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-sm font-medium text-zinc-400">
          Loading your ALbaraka GYM Member Pass...
        </div>
      }
    >
      <MemberDashboardLoader />
    </Suspense>
  );
}
