"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  createStoreManager,
  getAllStoreManagers,
  updateStoreManagerStatus,
  type StoreManager,
} from "@/features/dashboard/services/admin-api";

const createManagerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters long."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long.")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter."),
});

type CreateManagerValues = z.infer<typeof createManagerSchema>;

export default function ManageStoreManagers() {
  const [managers, setManagers] = useState<StoreManager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingManagerId, setUpdatingManagerId] = useState<string | null>(
    null,
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateManagerValues>({
    resolver: zodResolver(createManagerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    let isActive = true;

    async function loadManagers() {
      try {
        const data = await getAllStoreManagers();

        if (isActive) {
          setManagers(data);
          setLoadError(null);
        }
      } catch (error) {
        if (!isActive) return;

        const message =
          error instanceof Error
            ? error.message
            : "Failed to load store managers.";

        setLoadError(message);
        toast.error(message);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadManagers();

    return () => {
      isActive = false;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((key) => key + 1);
  }

  async function handleCreateManager(values: CreateManagerValues) {
    try {
      setIsCreating(true);

      const manager = await createStoreManager(values);

      setManagers((previousManagers) => [manager, ...previousManagers]);
      toast.success("Store manager created successfully.");
      reset();
      setIsCreateOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create store manager.",
      );
    } finally {
      setIsCreating(false);
    }
  }

  async function handleStatusChange(manager: StoreManager) {
    try {
      setUpdatingManagerId(manager._id);

      const newStatus = !manager.isActive;

      await updateStoreManagerStatus(manager._id, newStatus);

      setManagers((previousManagers) =>
        previousManagers.map((item) =>
          item._id === manager._id ? { ...item, isActive: newStatus } : item,
        ),
      );

      toast.success(
        `Store manager ${newStatus ? "activated" : "deactivated"} successfully.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update store manager status.",
      );
    } finally {
      setUpdatingManagerId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Admin Dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Manage Store Managers
          </h1>
          <p className="mt-2 text-muted-foreground">
            Create and manage store manager accounts.
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)}>
          <UserPlus className="mr-2 size-4" />
          Create Store Manager
        </Button>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Store Manager</DialogTitle>
            <DialogDescription>
              The new manager can use these credentials to sign in to the
              dashboard.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(handleCreateManager)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="manager-name">Full Name</Label>
              <Input
                id="manager-name"
                {...register("name")}
                placeholder="Store Manager Name"
                autoComplete="off"
              />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="manager-email">Email</Label>
              <Input
                id="manager-email"
                type="email"
                {...register("email")}
                placeholder="manager@greenbasket.com"
                autoComplete="off"
              />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="manager-password">Temporary Password</Label>
              <Input
                id="manager-password"
                type="password"
                {...register("password")}
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Must include uppercase and lowercase letters.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isCreating}
                onClick={() => setIsCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isCreating}>
                {isCreating ? "Creating..." : "Create Manager"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="overflow-hidden rounded-xl border bg-background">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-10 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="px-6 py-12 text-center">
            <p className="font-medium">Unable to load store managers</p>
            <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
            <Button variant="outline" className="mt-4" onClick={handleRetry}>
              Try Again
            </Button>
          </div>
        ) : managers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-medium">No store managers found.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create a store manager account to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-5 py-4 font-semibold">Manager</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
                  <th className="px-5 py-4 font-semibold">Assigned Store</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Joined</th>
                  <th className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {managers.map((manager) => (
                  <tr key={manager._id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {manager.image ? (
                          <Image
                            src={manager.image}
                            alt={manager.name}
                            width={40}
                            height={40}
                            className="size-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                            {manager.name?.charAt(0).toUpperCase() || "M"}
                          </div>
                        )}

                        <span className="font-medium">
                          {manager.name || "Unnamed Manager"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {manager.email}
                    </td>

                    <td className="px-5 py-4">
                      {manager.storeName ? (
                        <span className="font-medium text-foreground">
                          {manager.storeName}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Not assigned
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          manager.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {manager.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {manager.createdAt
                        ? new Date(manager.createdAt).toLocaleDateString(
                            "en-BD",
                          )
                        : "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <Button
                        size="sm"
                        variant={manager.isActive ? "destructive" : "default"}
                        disabled={updatingManagerId === manager._id}
                        onClick={() => handleStatusChange(manager)}
                      >
                        {updatingManagerId === manager._id
                          ? "Updating..."
                          : manager.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
