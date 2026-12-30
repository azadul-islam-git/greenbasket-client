import type { ReactNode } from "react";

import Navbar from "@/components/layouts/navbar";
import Footer from "@/components/layouts/footer";
import FloatingAIAssistant from "@/features/ai-assistant/components/floating-ai-assistant";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />

      <main className="flex-1">{children}</main>

      <Footer />

      <FloatingAIAssistant />
    </>
  );
}
