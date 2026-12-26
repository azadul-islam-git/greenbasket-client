import type { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <main className="min-h-screen bg-secondary/30">{children}</main>;
}
