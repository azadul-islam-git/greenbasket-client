import type { ReactNode } from "react";

import DashboardSidebar from "./dashboard-sidebar";
import DashboardHeader from "./dashboard-header";

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="flex min-h-screen bg-secondary/30">
      {/* Desktop sidebar */}
      <DashboardSidebar />

      {/* Main dashboard area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
