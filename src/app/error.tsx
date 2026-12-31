"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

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
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="size-8" />
        </div>

        <h1 className="mt-6 font-heading text-2xl font-bold text-foreground">
          Something went wrong
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          An unexpected error occurred while loading this page. Please try
          again, or head back to the storefront.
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
  );
}
