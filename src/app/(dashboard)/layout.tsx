import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import DashboardShell from "@/components/layouts/dashboard/dashboard-shell";
import DashboardGuard from "@/components/layouts/dashboard/dashboard-guard";
import { auth } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <DashboardShell>
      <DashboardGuard>{children}</DashboardGuard>
    </DashboardShell>
  );
}
