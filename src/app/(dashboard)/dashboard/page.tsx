import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

function getDashboardLink(role?: string | null) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";

    case "store_manager":
      return "/dashboard/manager";

    case "normal_user":
    default:
      return "/dashboard/customer";
  }
}

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect(`/login?callbackURL=${encodeURIComponent("/dashboard")}`);
  }

  redirect(getDashboardLink(session.user.role));
}
