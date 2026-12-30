"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  Menu,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import Logo from "@/components/shared/logo";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

const pageTitles = [
  { href: "/dashboard/admin/store-managers", title: "Manage Store Managers" },
  { href: "/dashboard/admin/assign-store", title: "Assign Store" },
  { href: "/dashboard/admin/transactions", title: "Manage Transactions" },
  { href: "/dashboard/admin/profile", title: "Admin Profile" },
  { href: "/dashboard/admin", title: "Admin Overview" },

  { href: "/dashboard/manager/add-product", title: "Add Products" },
  { href: "/dashboard/manager/products", title: "My Store" },
  { href: "/dashboard/manager/orders", title: "Manage Orders" },
  { href: "/dashboard/manager/profile", title: "Manager Profile" },
  { href: "/dashboard/manager", title: "Store Manager Overview" },

  { href: "/dashboard/customer/cart", title: "My Cart" },
  { href: "/dashboard/customer/checkout", title: "Checkout" },
  { href: "/dashboard/customer/orders", title: "My Orders" },
  { href: "/dashboard/customer/profile", title: "Profile Management" },
  { href: "/dashboard/customer", title: "Customer Overview" },
];

export default function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role as UserRole | undefined;

  const links = role ? navigation[role] : [];

  const currentPage = pageTitles.find(
    (page) => pathname === page.href || pathname.startsWith(`${page.href}/`),
  );

  const pageTitle = currentPage?.title ?? "Dashboard";

  const getInitials = (name?: string | null) => {
    if (!name) return "U";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const handleLogout = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Unable to sign out.");
        return;
      }

      toast.success("Logged out successfully.");
      router.push("/");
    } catch {
      toast.error("Something went wrong while logging out.");
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-20 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile navigation */}
        <Sheet>
          <SheetTrigger
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary lg:hidden"
            aria-label="Open dashboard navigation"
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>

          <SheetContent
            side="left"
            className="flex w-72.5 flex-col p-0 sm:w-[320px]"
          >
            <SheetHeader className="border-b border-border px-5 py-5 text-left">
              <SheetTitle>
                <Logo iconSize={38} />
              </SheetTitle>
            </SheetHeader>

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
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-border p-5">
              <p className="text-xs text-muted-foreground">
                GreenBasket Dashboard
              </p>
            </div>
          </SheetContent>
        </Sheet>

        {/* Page title */}
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {pageTitle}
          </h1>

          <p className="hidden text-xs text-muted-foreground sm:block">
            Manage your GreenBasket workspace.
          </p>
        </div>
      </div>

      {/* Right section */}
      {!isPending && user && (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-xl border border-border bg-background p-1.5 pr-2 transition-colors hover:bg-secondary sm:gap-3 sm:pr-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {getInitials(user.name)}
            </div>

            <div className="hidden min-w-0 text-left sm:block">
              <p className="max-w-36 truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {role === "admin"
                  ? "Administrator"
                  : role === "store_manager"
                    ? "Store Manager"
                    : "Customer"}
              </p>
            </div>

            <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </p>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
