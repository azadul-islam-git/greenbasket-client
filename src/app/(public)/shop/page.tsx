import { Suspense } from "react";

import ShopPageContent from "@/features/products/components/shop-page-content";
import RootLoading from "@/app/loading";

export default function ShopPage() {
  return (
    <Suspense fallback={<RootLoading />}>
      <ShopPageContent />
    </Suspense>
  );
}
