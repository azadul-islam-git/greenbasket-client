"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Menu,
  Search,
  ShoppingBasket,
  X,
  ArrowUpRight,
  UserRound,
} from "lucide-react";

import Logo from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import useCart from "@/features/cart/hooks/use-cart";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Stores", href: "/stores" },
  { label: "About Us", href: "/about" },
];

const buttonAnimation =
  "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-none";

// The active page gets a sprout (from the logo) growing out of its label.
function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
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

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close the menu when the page changes (including back/forward).
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileMenuOpen(false);
  }

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  // Temporary cart count.
  // We'll connect this to the actual cart state later.
  const { cartCount } = useCart();

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background px-4 sm:px-6 lg:px-8"
      // Tapping any link (logo, cart, menu items) closes the mobile menu.
      onClick={(event) => {
        if ((event.target as Element).closest("a")) setMobileMenuOpen(false);
      }}
    >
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
          {/* Cart */}
          <Link
            href="/cart"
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

          {/* Login */}
          <Link
            href="/sign-in"
            className="group relative isolate inline-flex h-11 items-center gap-3 overflow-hidden rounded-full border border-[#12935C]/30 bg-background pl-1.5 pr-6 text-sm font-semibold text-[#0B5D3D] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#12935C] hover:text-white hover:shadow-lg hover:shadow-[#064A32]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A362] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none dark:text-[#B9F238]"
          >
            {/* Expanding fill */}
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
            href="/sign-up"
            className="group relative inline-flex h-11 items-center gap-3 overflow-hidden rounded-full bg-linear-to-br from-[#12935C] to-[#064A32] pl-6 pr-1.5 text-sm font-semibold text-white shadow-md shadow-[#064A32]/25 ring-1 ring-inset ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#064A32]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A362] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none"
          >
            {/* Light sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/20 blur-sm transition-all duration-700 group-hover:left-[120%] motion-reduce:hidden"
            />
            <span className="relative">Register</span>
            <span className="relative grid size-8 place-items-center rounded-full bg-[#B9F238] text-[#064A32] transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1 lg:hidden">
          {/* Mobile Cart */}
          <Link
            href="/cart"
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

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className={`${buttonAnimation} rounded-full hover:bg-secondary`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </Button>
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

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-background px-4 py-5 lg:hidden">
          <nav className="flex flex-col items-start gap-4">
            {navLinks.map((link) => (
              <NavLink key={link.href} {...link} active={isActive(link.href)} />
            ))}
          </nav>

          <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5">
            {/* Login */}
            <Link
              href="/sign-in"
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
              href="/sign-up"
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
        </div>
      )}
    </header>
  );
}
