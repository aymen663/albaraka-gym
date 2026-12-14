import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedMemberId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MemberLoginView } from "@/components/member/MemberLoginView";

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
