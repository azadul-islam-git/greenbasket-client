"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBasket,
  ArrowUpRight,
  UserRound,
  LayoutDashboard,
  LogOut,
  Heart,
} from "lucide-react";

import Logo from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import useCart from "@/features/cart/hooks/use-cart";
import { useWishlist } from "@/features/wishlist/context/wishlist-context";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Stores", href: "/stores" },
  { label: "About Us", href: "/about" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Product Reviews", href: "/reviews" },
];

const buttonAnimation =
  "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-none";

// The active page gets a sprout growing out of its label.
function NavLink({
  href,
  label,
  active,
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`group relative text-sm transition-colors duration-200 ${
        active
          ? "font-semibold text-[#0B6B45] dark:text-[#B9F238]"
          : "font-medium text-muted-foreground hover:text-primary"
      }`}
    >
      {label}

      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`pointer-events-none absolute -right-3.5 -top-2 size-4 origin-bottom-left transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
          active
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-45 scale-0 opacity-0 group-hover:scale-75 group-hover:opacity-50"
        }`}
      >
        <path d="M5 14C4 7 8 2 15 2C15 9 11 13 5 14Z" fill="#8BCF1E" />
        <path d="M5 14C1 13 0 10 1 6C4 7 6 9 5 14Z" fill="#22B573" />
      </svg>
    </Link>
  );
}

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

function getUserInitials(name?: string | null, email?: string | null) {
  const value = name?.trim() || email?.trim() || "User";

  return value
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { cartCount, clearCart } = useCart();
  const { wishlistCount } = useWishlist();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const dashboardLink = getDashboardLink(user?.role);
  const userName = user?.name || "My Account";
  const userEmail = user?.email || "";

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  async function handleLogout() {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        console.error("Logout failed:", error);
        return;
      }

      clearCart();
      setMobileMenuOpen(false);

      router.push("/");
    } catch (error) {
      console.error("Unexpected logout error:", error);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background px-4 sm:px-6 lg:px-8">
      {/* Desktop First Row / Mobile Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 py-4">
        {/* Logo */}
        <Logo />

        {/* Desktop Search */}
        <form
          action="/shop"
          method="GET"
          className="hidden max-w-xl flex-1 lg:block"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              name="q"
              placeholder="Search fresh groceries, products..."
              className="h-11 rounded-full border-border bg-secondary/50 pl-11 pr-5 shadow-none transition-colors focus-visible:bg-background"
            />
          </div>
        </form>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {/* Wishlist: visible only to authenticated customers */}
          {!isPending && user?.role === "normal_user" && (
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="group relative flex size-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-inset ring-rose-200 transition-all duration-300 hover:-translate-y-0.5 hover:rounded-full hover:shadow-lg hover:shadow-rose-200"
            >
              <Heart className="size-5 transition-transform duration-300 group-hover:scale-110" />

              {wishlistCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-background">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>
          )}

          {/* Cart: visible only to authenticated customers */}
          {!isPending && user?.role === "normal_user" && (
            <Link
              href="/dashboard/customer/cart"
              aria-label={`Shopping cart, ${cartCount} items`}
              className="group relative flex size-11 items-center justify-center rounded-2xl bg-linear-to-br from-[#E9FBD0] to-[#CFF5DF] text-[#064A32] ring-1 ring-inset ring-[#12935C]/20 transition-all duration-300 hover:-translate-y-0.5 hover:rounded-full hover:shadow-lg hover:shadow-[#12935C]/25"
            >
              <ShoppingBasket className="size-5 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />

              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-[#064A32] text-[10px] font-bold text-[#B9F238] ring-2 ring-background transition-transform duration-300 group-hover:scale-110">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Authentication Actions */}
          {!isPending &&
            (user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex h-11 items-center gap-2 rounded-full px-2.5 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Avatar className="size-8">
                    <AvatarImage src={user.image || undefined} alt={userName} />
                    <AvatarFallback className="bg-[#DDF3D5] text-xs font-semibold text-[#064A32]">
                      {getUserInitials(user.name, user.email)}
                    </AvatarFallback>
                  </Avatar>

                  <span className="max-w-28 truncate text-sm font-semibold">
                    {userName}
                  </span>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  sideOffset={12}
                  className="w-72 rounded-2xl border border-[#DCE8D8] bg-background p-2 text-foreground shadow-xl shadow-[#174D38]/10"
                >
                  {/* Profile Header */}
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="p-3 font-normal">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-11 border-2 border-[#DCE8D8]">
                          <AvatarImage
                            src={user.image || undefined}
                            alt={userName}
                          />
                          <AvatarFallback className="bg-[#E5F2DC] font-semibold text-[#174D38]">
                            {getUserInitials(user.name, user.email)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {userName}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {userEmail}
                          </p>

                          <span className="mt-1.5 inline-flex rounded-full bg-[#E8F3E1] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#174D38]">
                            {user.role === "admin"
                              ? "ADMIN"
                              : user.role === "store_manager"
                                ? "STORE MANAGER"
                                : "CUSTOMER"}
                          </span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator className="my-2 bg-border" />

                  {/* Dashboard */}
                  <DropdownMenuGroup>
                    <DropdownMenuItem className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 data-highlighted:bg-[#EAF3E5] data-highlighted:text-[#174D38]">
                      <Link href={dashboardLink}>
                        <span className="flex size-9 items-center justify-center rounded-lg bg-[#EAF3E5] text-[#174D38] transition-colors duration-200 group-data-highlighted:bg-[#D8EBCB]">
                          <LayoutDashboard className="size-4.25" />
                        </span>

                        <span className="flex-1">My Dashboard</span>

                        <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-data-highlighted:translate-x-0.5 group-data-highlighted:-translate-y-0.5 group-data-highlighted:text-[#174D38]" />
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator className="my-2 bg-border" />

                  {/* Logout */}
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => void handleLogout()}
                      className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors duration-200 data-highlighted:bg-red-50 data-highlighted:text-red-700"
                    >
                      <span className="flex size-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors duration-200 group-data-highlighted:bg-red-100">
                        <LogOut className="size-4.25" />
                      </span>

                      <span>Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                {/* Login */}
                <Link
                  href="/login"
                  className="group relative isolate inline-flex h-11 items-center gap-3 overflow-hidden rounded-full border border-[#12935C]/30 bg-background pl-1.5 pr-6 text-sm font-semibold text-[#0B5D3D] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#12935C] hover:text-white hover:shadow-lg hover:shadow-[#064A32]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A362] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none dark:text-[#B9F238]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-1/2 -z-10 size-8 -translate-y-1/2 rounded-full bg-[#12935C]/12 transition-all duration-500 group-hover:scale-[8] group-hover:bg-[#0B6B45] motion-reduce:transition-none"
                  />

                  <span className="grid size-8 place-items-center">
                    <UserRound className="size-4 transition-transform duration-300 group-hover:scale-110" />
                  </span>

                  <span>Login</span>
                </Link>

                {/* Register */}
                <Link
                  href="/register"
                  className="group relative inline-flex h-11 items-center gap-3 overflow-hidden rounded-full bg-linear-to-br from-[#12935C] to-[#064A32] pl-6 pr-1.5 text-sm font-semibold text-white shadow-md shadow-[#064A32]/25 ring-1 ring-inset ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#064A32]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A362] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/20 blur-sm transition-all duration-700 group-hover:left-[120%] motion-reduce:hidden"
                  />

                  <span className="relative">Register</span>

                  <span className="relative grid size-8 place-items-center rounded-full bg-[#B9F238] text-[#064A32] transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
              </>
            ))}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1 lg:hidden">
          {/* Mobile Wishlist: visible only to authenticated customers */}
          {!isPending && user?.role === "normal_user" && (
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="group relative flex size-10 items-center justify-center rounded-full text-rose-500 transition-colors duration-200 hover:bg-secondary"
            >
              <Heart className="size-5 transition-transform duration-200 group-hover:scale-110" />

              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>
          )}

          {/* Mobile Cart: visible only to authenticated customers */}
          {!isPending && user?.role === "normal_user" && (
            <Link
              href="/dashboard/customer/cart"
              aria-label={`Shopping cart, ${cartCount} items`}
              className="group relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors duration-200 hover:bg-secondary"
            >
              <ShoppingBasket className="size-5 transition-transform duration-200 group-hover:-translate-y-0.5" />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Mobile Sheet Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className={`${buttonAnimation} inline-flex size-10 items-center justify-center rounded-full text-foreground hover:bg-secondary`}
            >
              <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="flex w-75 flex-col overflow-y-auto sm:w-90"
            >
              <SheetHeader className="border-b border-border pb-5">
                <SheetTitle className="text-left">Navigation</SheetTitle>
              </SheetHeader>

              {/* Mobile Navigation Links */}
              <nav className="flex flex-col gap-5 py-5">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.href}
                    {...link}
                    active={isActive(link.href)}
                    onClick={() => setMobileMenuOpen(false)}
                  />
                ))}
              </nav>

              <div className="mt-auto border-t border-border pt-5">
                {!isPending &&
                  (user ? (
                    <div className="space-y-4">
                      {/* Mobile User Information */}
                      <div className="flex items-center gap-3">
                        <Avatar className="size-10">
                          <AvatarImage
                            src={user.image || undefined}
                            alt={userName}
                          />
                          <AvatarFallback className="bg-[#DDF3D5] text-sm font-semibold text-[#064A32]">
                            {getUserInitials(user.name, user.email)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {userName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {userEmail}
                          </p>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={
                          <Link
                            href={dashboardLink}
                            onClick={() => setMobileMenuOpen(false)}
                          />
                        }
                        className="w-full justify-start rounded-full"
                      >
                        <LayoutDashboard className="mr-2 size-4" />
                        Dashboard
                      </Button>

                      <Button
                        variant="destructive"
                        className="w-full rounded-full"
                        onClick={() => void handleLogout()}
                      >
                        <LogOut className="mr-2 size-4" />
                        Logout
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {/* Login */}
                      <Link
                        href="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="group relative isolate flex h-11 w-full items-center justify-center overflow-hidden rounded-full border border-[#12935C]/30 bg-background text-sm font-semibold text-[#0B5D3D] transition-all duration-300 hover:border-[#12935C] hover:text-white active:scale-[0.98] dark:text-[#B9F238]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-1.5 top-1/2 -z-10 size-8 -translate-y-1/2 rounded-full bg-[#12935C]/12 transition-all duration-500 group-hover:scale-[70] group-hover:bg-[#0B6B45]"
                        />
                        <span className="absolute left-1.5 grid size-8 place-items-center">
                          <UserRound className="size-4" />
                        </span>
                        Login
                      </Link>

                      {/* Register */}
                      <Link
                        href="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="group relative flex h-11 w-full items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#12935C] to-[#064A32] text-sm font-semibold text-white shadow-md shadow-[#064A32]/25 ring-1 ring-inset ring-white/15 transition-all duration-300 active:scale-[0.98]"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/20 blur-sm transition-all duration-700 group-hover:left-[120%]"
                        />
                        Register
                        <span className="absolute right-1.5 grid size-8 place-items-center rounded-full bg-[#B9F238] text-[#064A32] transition-transform duration-300 group-hover:rotate-45">
                          <ArrowUpRight className="size-4" />
                        </span>
                      </Link>
                    </div>
                  ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Mobile Search */}
      <form action="/shop" method="GET" className="px-4 pb-4 sm:px-6 lg:hidden">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            name="q"
            aria-label="Search groceries and products"
            placeholder="Search groceries and products..."
            className="h-11 rounded-full border-border bg-secondary/50 pl-11 pr-5 shadow-none transition-colors focus-visible:bg-background"
          />
        </div>
      </form>

      {/* Desktop Second Row */}
      <div className="hidden border-t border-border/70 lg:block">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-9">
            {navLinks.map((link) => (
              <NavLink key={link.href} {...link} active={isActive(link.href)} />
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
