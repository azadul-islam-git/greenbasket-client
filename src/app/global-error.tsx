"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { AlertTriangle, RotateCcw } from "lucide-react";

import "./globals.css";
import { Button } from "@/components/ui/button";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-20 text-foreground">
          <div className="max-w-md text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="size-8" />
            </div>

            <h1 className="mt-6 font-heading text-2xl font-bold">
              Something went wrong
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              An unexpected error occurred. Please try again, or return to the
              GreenBasket storefront.
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={retry}>
                <RotateCcw className="mr-2 size-4" />
                Try Again
              </Button>

              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/" />}
              >
                Back to Home
              </Button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
