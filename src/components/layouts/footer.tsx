import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Logo from "@/components/shared/logo";

const footerLinks = {
  explore: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Wishlist", href: "/wishlist" },
    { label: "Product Reviews", href: "/reviews" },
  ],
  account: [
    { label: "Login", href: "/login" },
    { label: "Register", href: "/register" },
    { label: "Shopping Cart", href: "/dashboard/customer/cart" },
  ],
};

const linkStyle =
  "text-sm text-white/65 transition-colors duration-200 hover:text-white";

export default function Footer() {
  return (
    <footer className="bg-[#174D38] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-7 pt-14 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div className="space-y-5">
            <Logo showTagline variant="inverse" />

            <p className="max-w-xs text-sm leading-7 text-white/65">
              Bringing fresh groceries closer to your home. Shop smarter, eat
              fresher, and enjoy quality products delivered to your door.
            </p>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Facebook"
                className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/75 transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/10 hover:text-white"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4 fill-current"
                >
                  <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7v3.2h2.8V21h3.7Z" />
                </svg>
              </Link>

              <Link
                href="/"
                aria-label="Instagram"
                className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/75 transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/10 hover:text-white"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4 fill-none stroke-current stroke-2"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="0.75"
                    className="fill-current stroke-none"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-heading text-sm font-bold text-white">
              Explore
            </h3>

            <ul className="mt-5 space-y-4">
              {footerLinks.explore.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkStyle}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-heading text-sm font-bold text-white">
              Your Account
            </h3>

            <ul className="mt-5 space-y-4">
              {footerLinks.account.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkStyle}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Shopping CTA */}
          <div>
            <h3 className="font-heading text-sm font-bold text-white">
              Freshness Starts Here
            </h3>

            <p className="mt-5 text-sm leading-7 text-white/65">
              Discover fresh produce, everyday essentials, and quality groceries
              for your home.
            </p>

            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#E9A83A] transition-all duration-200 hover:gap-3 hover:text-[#F4BD61]"
            >
              Explore groceries
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>

          <p>Freshness in every basket.</p>
        </div>
      </div>
    </footer>
  );
}
