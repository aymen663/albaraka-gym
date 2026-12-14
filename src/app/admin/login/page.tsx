import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminLoginView } from "@/components/admin/AdminLoginView";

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
