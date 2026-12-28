import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen w-full bg-background">
      <div className="w-full">{children}</div>
    </main>
  );
}
