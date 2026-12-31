"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";

import {
  deleteProduct,
  getMyProducts,
} from "@/features/products/services/product-api";

import ProductForm from "@/features/products/components/product-form";
import type { ManagerProduct } from "@/features/products/types/product";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function MyProducts() {
  const [products, setProducts] = useState<ManagerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState<ManagerProduct | null>(
    null,
  );

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function fetchProducts() {
    try {
      setError("");
      const data = await getMyProducts();
      setProducts(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to retrieve your products.";

      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        const data = await getMyProducts();

        if (isMounted) {
          setProducts(data);
        }
      } catch (error) {
        if (isMounted) {
          const message =
            error instanceof Error
              ? error.message
              : "Failed to retrieve your products.";

          setError(message);
          toast.error(message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleEdit(product: ManagerProduct) {
    setSelectedProduct(product);
    setIsEditOpen(true);
  }

  function handleDelete(product: ManagerProduct) {
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!selectedProduct) return;

    try {
      setIsDeleting(true);

      await deleteProduct(selectedProduct._id);

      toast.success("Product deleted successfully.");

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product._id !== selectedProduct._id,
        ),
      );

      setIsDeleteOpen(false);
      setSelectedProduct(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete product.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl border bg-card"
          >
            <Skeleton className="aspect-square w-full" />
            <div className="space-y-3 p-4">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-card p-8 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" className="mt-4" onClick={fetchProducts}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {products.length}{" "}
          {products.length === 1 ? "product" : "products"}
        </p>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard/manager/add-product" />}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            No products yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You haven&apos;t added any products to your store.
          </p>
          <Button
            className="mt-6"
            nativeButton={false}
            render={<Link href="/dashboard/manager/add-product" />}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Your First Product
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const isAvailable = product.stock > 0;
            const currentPrice = product.discountedPrice ?? product.price;

            return (
              <div
                key={product._id}
                className="overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-square bg-secondary">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-foreground">
                        {product.name}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {product.category}
                      </p>
                    </div>

                    <Badge variant={isAvailable ? "default" : "destructive"}>
                      {isAvailable ? "In Stock" : "Out of Stock"}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">
                      ৳{currentPrice}
                    </span>

                    {product.discountedPrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        ৳{product.price}
                      </span>
                    )}

                    <span className="ml-auto text-sm text-muted-foreground">
                      Stock: {product.stock}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    Unit: {product.unit}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleEdit(product)}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>

                    <Button
                      variant="destructive"
                      onClick={() => handleDelete(product)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update the information for this product.
            </DialogDescription>
          </DialogHeader>

          {selectedProduct && (
            <ProductForm
              key={selectedProduct._id}
              product={selectedProduct}
              onSuccess={() => {
                setIsEditOpen(false);
                setSelectedProduct(null);
                fetchProducts();
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Product?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong>{selectedProduct?.name}</strong>? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
