import AdminStoreForm from "@/features/stores/components/admin-store-form";

export default function NewStorePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Admin Dashboard</p>

        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Assign a Store
        </h1>

        <p className="max-w-2xl text-muted-foreground">
          Create a new store and assign it to an available store manager.
        </p>
      </div>

      <div className="rounded-xl border bg-background p-6 shadow-sm sm:p-8">
        <AdminStoreForm />
      </div>
    </div>
  );
}
