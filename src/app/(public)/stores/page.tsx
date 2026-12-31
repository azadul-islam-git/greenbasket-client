import type { Metadata } from "next";

import StoresPageContent from "@/features/stores/components/stores-page-content";

export const metadata: Metadata = {
  title: "Stores",
  description:
    "Discover the active grocery stores and local partners on GreenBasket.",
};

export default function StoresPage() {
  return <StoresPageContent />;
}
