"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ImagePlus, LoaderCircle } from "lucide-react";

import {
  createProduct,
  updateProduct,
} from "@/features/products/services/product-api";
import { uploadImage, validateImageFile } from "@/features/uploads/services/upload-api";

import type { ManagerProduct } from "@/features/products/types/product";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PRODUCT_CATEGORIES } from "@/features/products/constants/product-categories";

const productSchema = z
  .object({
    name: z.string().trim().min(1, "Product name is required."),
    description: z.string().trim().min(1, "Product description is required."),
    category: z
      .string()
      .trim()
      .min(1, "Please select a product category.")
      .refine(
        (category) =>
          PRODUCT_CATEGORIES.some((allowed) => allowed === category),
        "Please select a valid product category.",
      ),
    image: z.string().trim().url("Upload an image or enter a valid image URL."),
    price: z.coerce.number().positive("Price must be greater than zero."),
    discountedPrice: z.string(),
    unit: z.string().trim().min(1, "Product unit is required."),
    stock: z.coerce
      .number()
      .int("Stock must be a whole number.")
      .min(0, "Stock cannot be negative."),
  })
  .superRefine((data, context) => {
    if (data.discountedPrice.trim() !== "") {
      const discountedPrice = Number(data.discountedPrice);

      if (
        !Number.isFinite(discountedPrice) ||
        discountedPrice <= 0 ||
        discountedPrice >= data.price
      ) {
        context.addIssue({
          code: "custom",
          path: ["discountedPrice"],
          message:
            "Discounted price must be greater than zero and less than the regular price.",
        });
      }
    }
  });

type ProductFormValues = z.input<typeof productSchema>;
type ValidatedProductFormValues = z.output<typeof productSchema>;

interface ProductFormProps {
  product?: ManagerProduct;
  onSuccess?: () => void;
}

export default function ProductForm({ product, onSuccess }: ProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<ProductFormValues, undefined, ValidatedProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      category: product?.category ?? "",
      image: product?.image ?? "",
      price: product?.price ?? 0,
      discountedPrice:
        product?.discountedPrice != null ? String(product.discountedPrice) : "",
      unit: product?.unit ?? "",
      stock: product?.stock ?? 0,
    },
  });

  const imageValue = useWatch({ control, name: "image" });
  const hasPreview =
    typeof imageValue === "string" && /^https?:\/\//i.test(imageValue.trim());

  async function handleImageUpload(file: File | undefined) {
    if (!file) return;

    const validationError = validateImageFile(file);

    if (validationError) {
      toast.error(validationError);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setIsUploading(true);

    try {
      const imageUrl = await uploadImage(file);

      setValue("image", imageUrl, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setUploadedFileName(file.name);

      toast.success("Product image uploaded successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to upload image.",
      );
    } finally {
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function onSubmit(values: ValidatedProductFormValues) {
    const productData = {
      name: values.name,
      description: values.description,
      category: values.category,
      image: values.image,
      price: values.price,
      ...(values.discountedPrice.trim() !== "" && {
        discountedPrice: Number(values.discountedPrice),
      }),
      unit: values.unit,
      stock: values.stock,
    };

    try {
      setIsSubmitting(true);

      if (product) {
        await updateProduct(product._id, productData);
        toast.success("Product updated successfully.");
        onSuccess?.();
      } else {
        await createProduct(productData);
        toast.success("Product created successfully.");
        reset();
        setUploadedFileName("");
        onSuccess?.();
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : product
            ? "Failed to update product."
            : "Failed to create product.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Product Name</Label>
        <Input id="name" {...register("name")} placeholder="Fresh Red Apples" />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...register("description")}
          placeholder="Describe the product..."
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          {...register("category")}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Select a category</option>

          {PRODUCT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="text-sm text-destructive">{errors.category.message}</p>
        )}
      </div>

      <div className="space-y-3">
        <Label htmlFor="product-image-file">Product Image</Label>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-secondary/40">
            {hasPreview ? (
              <Image
                src={imageValue.trim()}
                alt="Product preview"
                fill
                sizes="128px"
                className="object-cover"
              />
            ) : (
              <ImagePlus className="size-8 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <input
              ref={fileInputRef}
              id="product-image-file"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void handleImageUpload(event.target.files?.[0])}
            />

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                ) : (
                  <ImagePlus className="mr-2 size-4" />
                )}
                {isUploading ? "Uploading..." : "Upload Image"}
              </Button>

              <p className="text-xs text-muted-foreground">
                JPG, PNG or WEBP. Maximum size: 10 MB.
              </p>
            </div>

            {uploadedFileName && (
              <p className="truncate text-xs text-primary">
                Uploaded: {uploadedFileName}
              </p>
            )}

            <div className="space-y-2">
              <Label
                htmlFor="image"
                className="text-xs font-normal text-muted-foreground"
              >
                Or paste an image URL
              </Label>
              <Input
                id="image"
                {...register("image")}
                placeholder="https://example.com/product.jpg"
              />
            </div>
          </div>
        </div>

        {errors.image && (
          <p className="text-sm text-destructive">{errors.image.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="price">Regular Price (৳)</Label>
          <Input
            id="price"
            type="number"
            step="any"
            {...register("price")}
            placeholder="280"
          />
          {errors.price && (
            <p className="text-sm text-destructive">{errors.price.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="discountedPrice">Discounted Price (৳)</Label>
          <Input
            id="discountedPrice"
            type="number"
            step="any"
            {...register("discountedPrice")}
            placeholder="Optional"
          />
          {errors.discountedPrice && (
            <p className="text-sm text-destructive">
              {errors.discountedPrice.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="unit">Unit</Label>
          <Input
            id="unit"
            {...register("unit")}
            placeholder="1 kg, 1 litre, 12 pieces"
          />
          {errors.unit && (
            <p className="text-sm text-destructive">{errors.unit.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="stock">Stock Quantity</Label>
          <Input
            id="stock"
            type="number"
            step="1"
            {...register("stock")}
            placeholder="50"
          />
          {errors.stock && (
            <p className="text-sm text-destructive">{errors.stock.message}</p>
          )}
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting || isUploading}>
        {isUploading
          ? "Uploading image..."
          : isSubmitting
            ? product
              ? "Updating Product..."
              : "Creating Product..."
            : product
              ? "Update Product"
              : "Create Product"}
      </Button>
    </form>
  );
}
