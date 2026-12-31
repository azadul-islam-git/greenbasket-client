import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <SearchX className="size-8" />
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          404 — Page Not Found
        </p>

        <h1 className="mt-3 font-heading text-3xl font-bold text-foreground">
          We couldn&apos;t find that page
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The page you are looking for may have moved, or the link might be
          incorrect. Let&apos;s get you back to fresh groceries.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button nativeButton={false} render={<Link href="/" />}>
            <ArrowLeft className="mr-2 size-4" />
            Back to Home
          </Button>

          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/shop" />}
          >
            Browse Shop
          </Button>
        </div>
      </div>
    </main>
  );
}
