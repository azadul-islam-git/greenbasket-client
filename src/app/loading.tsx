export default function RootLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-20">
      <div className="text-center">
        <div className="mx-auto size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <p className="mt-5 text-sm text-muted-foreground">
          Loading, please wait...
        </p>
      </div>
    </div>
  );
}
