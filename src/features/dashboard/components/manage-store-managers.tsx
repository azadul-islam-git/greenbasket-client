"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

import {
  getAllStoreManagers,
  updateStoreManagerStatus,
  type StoreManager,
} from "@/features/dashboard/services/admin-api";

export default function ManageStoreManagers() {
  const [managers, setManagers] = useState<StoreManager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingManagerId, setUpdatingManagerId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    async function loadManagers() {
      try {
        const data = await getAllStoreManagers();
        setManagers(data);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load store managers.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadManagers();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-75 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading store managers...
        </p>
      </div>
    );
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
      <div>
        <p className="text-sm font-medium text-primary">Admin Dashboard</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Manage Store Managers
        </h1>
        <p className="mt-2 text-muted-foreground">
          View and manage registered store manager accounts.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-background">
        {managers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-medium">No store managers found.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Registered store managers will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-5 py-4 font-semibold">Manager</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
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
