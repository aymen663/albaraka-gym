import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { NOINDEX_ROBOTS } from "@/lib/site";
import { AdminLoginView } from "@/components/admin/AdminLoginView";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: NOINDEX_ROBOTS,
};

async function AdminLoginGate() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    redirect("/admin");
  }
  return <AdminLoginView />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-sm text-zinc-400">
          Checking session...
        </div>
      }
    >
      <AdminLoginGate />
    </Suspense>
  );
}
