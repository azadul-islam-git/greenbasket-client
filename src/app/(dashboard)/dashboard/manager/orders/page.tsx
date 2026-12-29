import ManagerOrders from "@/features/orders/components/manager-orders";

export default function ManagerOrdersPage() {
  return (
    <main className="min-h-screen bg-secondary/30 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Manage Orders
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            View and manage orders from your store.
          </p>
        </div>

        <ManagerOrders />
      </div>
    </main>
  );
}
