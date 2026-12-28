"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import {
  AvailableStoreManager,
  createStore,
  getAvailableStoreManagers,
} from "@/features/stores/services/store-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const storeSchema = z.object({
  name: z.string().trim().min(2, "Store name is required."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters."),
  managerId: z.string().min(1, "Please select a store manager."),
  phone: z.string().trim().min(10, "Enter a valid phone number."),
  street: z.string().trim().min(3, "Street address is required."),
  city: z.string().trim().min(2, "City is required."),
  postalCode: z.string().trim().min(3, "Postal code is required."),
  image: z.string().trim().url("Enter a valid image URL."),
});

type StoreFormValues = z.infer<typeof storeSchema>;

export default function AdminStoreForm() {
  const [managers, setManagers] = useState<AvailableStoreManager[]>([]);
  const [isLoadingManagers, setIsLoadingManagers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: "",
      description: "",
      managerId: "",
      phone: "",
      street: "",
      city: "",
      postalCode: "",
      image: "",
    },
  });

  useEffect(() => {
    async function loadManagers() {
      try {
        const data = await getAvailableStoreManagers();
        setManagers(data);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load store managers.",
        );
      } finally {
        setIsLoadingManagers(false);
      }
    }

    loadManagers();
  }, []);

  async function onSubmit(values: StoreFormValues) {
    try {
      setIsSubmitting(true);

      await createStore({
        name: values.name,
        description: values.description,
        managerId: values.managerId,
        phone: values.phone,
        address: {
          street: values.street,
          city: values.city,
          postalCode: values.postalCode,
        },
        image: values.image,
      });

      toast.success("Store created and assigned successfully.");

      reset({
        name: "",
        description: "",
        managerId: "",
        phone: "",
        street: "",
        city: "",
        postalCode: "",
        image: "",
      });

      const updatedManagers = await getAvailableStoreManagers();
      setManagers(updatedManagers);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create store.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="managerId">Store Manager</Label>

        <select
          id="managerId"
          {...register("managerId")}
          disabled={isLoadingManagers || managers.length === 0}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">
            {isLoadingManagers
              ? "Loading managers..."
              : managers.length === 0
                ? "No available managers"
                : "Select a store manager"}
          </option>

          {managers.map((manager) => (
            <option key={manager._id} value={manager._id}>
              {manager.name} ({manager.email})
            </option>
          ))}
        </select>

        {errors.managerId && (
          <p className="text-sm text-destructive">{errors.managerId.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Store Name</Label>
        <Input
          id="name"
          {...register("name")}
          placeholder="Green Valley Grocery"
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...register("description")}
          placeholder="Describe the store..."
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number</Label>
        <Input id="phone" {...register("phone")} placeholder="+8801XXXXXXXXX" />
        {errors.phone && (
          <p className="text-sm text-destructive">{errors.phone.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="street">Street Address</Label>
          <Input
            id="street"
            {...register("street")}
            placeholder="House, road, area"
          />
          {errors.street && (
            <p className="text-sm text-destructive">{errors.street.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" {...register("city")} placeholder="Dhaka" />
          {errors.city && (
            <p className="text-sm text-destructive">{errors.city.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="postalCode">Postal Code</Label>
        <Input id="postalCode" {...register("postalCode")} placeholder="1207" />
        {errors.postalCode && (
          <p className="text-sm text-destructive">
            {errors.postalCode.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="image">Store Image URL</Label>
        <Input
          id="image"
          {...register("image")}
          placeholder="https://example.com/store.jpg"
        />
        {errors.image && (
          <p className="text-sm text-destructive">{errors.image.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || isLoadingManagers || managers.length === 0}
      >
        {isSubmitting ? "Creating Store..." : "Create & Assign Store"}
      </Button>
    </form>
  );
}
