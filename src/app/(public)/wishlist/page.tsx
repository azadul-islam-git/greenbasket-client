import type { Metadata } from "next";

import WishlistPageContent from "@/features/wishlist/components/wishlist-page-content";

export const metadata: Metadata = {
  title: "My Wishlist",
  description: "View and manage products saved to your GreenBasket wishlist.",
};

export default function WishlistPage() {
  return <WishlistPageContent />;
}
