import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { serializeMember } from "@/lib/member-serializer";
import { getLocalTodayDateKey } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

async function AdminDashboardLoader() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/admin/login");
  }

  const todayKey = getLocalTodayDateKey();
  const memberRows = await prisma.member.findMany({
    orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
  });

  const initialMembers = memberRows.map((row) =>
    serializeMember(row, todayKey, true)
  );

  return (
    <AdminDashboardClient
      initialMembers={initialMembers}
      todayKey={todayKey}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-sm font-medium text-zinc-400">
          Loading ALbaraka GYM Command Center...
        </div>
      }
    >
      <AdminDashboardLoader />
    </Suspense>
  );
}
