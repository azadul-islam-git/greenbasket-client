import ProductForm from "@/features/products/components/product-form";

export default function NewProductPage() {
  return (
    <main className="min-h-screen bg-secondary/30 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Add New Product
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Add a grocery product to your assigned store.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <ProductForm />
        </div>
      </div>
    </main>
  );
}
