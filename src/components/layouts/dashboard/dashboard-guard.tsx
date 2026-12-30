"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

type UserRole = "admin" | "store_manager" | "normal_user";

const ROLE_HOME: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  store_manager: "/dashboard/manager",
  normal_user: "/dashboard/customer",
};

const ROUTE_ROLES: Array<{ prefix: string; role: UserRole }> = [
  { prefix: "/dashboard/admin", role: "admin" },
  { prefix: "/dashboard/manager", role: "store_manager" },
  { prefix: "/dashboard/customer", role: "normal_user" },
];

function isRole(value: string | undefined | null): value is UserRole {
  return value === "admin" || value === "store_manager" || value === "normal_user";
}

export default function DashboardGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const role = session?.user?.role;
  const requiredRoute = ROUTE_ROLES.find(
    (route) =>
      pathname === route.prefix || pathname.startsWith(`${route.prefix}/`),
  );
  const isAuthorized =
    Boolean(session?.user) &&
    isRole(role) &&
    (!requiredRoute || requiredRoute.role === role);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace(`/login?callbackURL=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!isRole(role)) {
      router.replace("/dashboard/customer");
      return;
    }

    if (requiredRoute && requiredRoute.role !== role) {
      router.replace(ROLE_HOME[role]);
    }
  }, [isPending, session, role, requiredRoute, pathname, router]);

  if (isPending || !isAuthorized) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            Checking your access...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
