"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ReceiptText,
  Users,
  UserRound,
  Store,
  PackagePlus,
  ClipboardList,
  ShoppingCart,
  CreditCard,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import Logo from "@/components/shared/logo";

type UserRole = "admin" | "store_manager" | "normal_user";

const navigation = {
  admin: [
    {
      label: "Admin Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Manage Store Managers",
      href: "/dashboard/admin/store-managers",
      icon: Users,
    },
    {
      label: "Assign Store",
      href: "/dashboard/admin/assign-store",
      icon: Store,
    },
    {
      label: "Manage Transactions",
      href: "/dashboard/admin/transactions",
      icon: ReceiptText,
    },
    {
      label: "Admin Profile",
      href: "/dashboard/admin/profile",
      icon: UserRound,
    },
  ],

  store_manager: [
    {
      label: "Store Manager Overview",
      href: "/dashboard/manager",
      icon: LayoutDashboard,
    },
    {
      label: "My Store",
      href: "/dashboard/manager/products",
      icon: Store,
    },
    {
      label: "Add Products",
      href: "/dashboard/manager/add-product",
      icon: PackagePlus,
    },
    {
      label: "Manage Orders",
      href: "/dashboard/manager/orders",
      icon: ClipboardList,
    },
    {
      label: "Manager Profile",
      href: "/dashboard/manager/profile",
      icon: UserRound,
    },
  ],

  normal_user: [
    {
      label: "Customer Overview",
      href: "/dashboard/customer",
      icon: LayoutDashboard,
    },
    {
      label: "My Cart",
      href: "/dashboard/customer/cart",
      icon: ShoppingCart,
    },
    {
      label: "Checkout",
      href: "/dashboard/customer/checkout",
      icon: CreditCard,
    },
    {
      label: "My Orders",
      href: "/dashboard/customer/orders",
      icon: ClipboardList,
    },
    {
      label: "Profile Management",
      href: "/dashboard/customer/profile",
      icon: UserRound,
    },
  ],
};

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const role = session?.user?.role as UserRole | undefined;

  if (isPending) {
    return (
      <aside className="hidden min-h-screen w-72 shrink-0 border-r border-border bg-background lg:block">
        <div className="animate-pulse p-6">
          <div className="h-9 w-36 rounded-lg bg-muted" />
          <div className="mt-12 space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-11 rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </aside>
    );
  }

  if (!role || !navigation[role]) {
    return null;
  }

  const links = navigation[role];

  return (
    <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-border bg-background lg:flex">
      {/* Logo */}
      <div className="flex h-20 items-center border-b border-border px-6">
        <Logo iconSize={40} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>

        {links.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard/admin" &&
              item.href !== "/dashboard/manager" &&
              item.href !== "/dashboard/customer" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />

              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-5">
        <p className="text-xs text-muted-foreground">GreenBasket Dashboard</p>
        <p className="mt-1 text-xs font-medium text-foreground">
          Freshness in Every Basket
        </p>
      </div>
    </aside>
  );
}
