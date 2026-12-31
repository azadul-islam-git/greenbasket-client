import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import ProductDetails from "@/features/products/components/product-details";
import { auth } from "@/lib/auth";

interface ProductDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const metadata: Metadata = {
  title: "Product Details",
  description: "View product information, stock availability, and reviews.",
};

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect(`/login?callbackURL=${encodeURIComponent(`/shop/${id}`)}`);
  }

  return <ProductDetails productId={id} />;
}
