import { useState, useCallback } from "react";
import { productStore, activityStore } from "@/lib/storage";
import type { Product, ProductCategory } from "@/types";
import { generateId } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";

export function useInventory() {
  const { session } = useAuthStore();
  const [refresh, setRefresh] = useState(0);
  const bump = () => setRefresh(r => r + 1);

  const getProducts = useCallback(() => productStore.getActive(), [refresh]);

  const addProduct = useCallback((data: Omit<Product, "id" | "createdAt" | "updatedAt" | "active">) => {
    const product: Product = {
      ...data,
      id: generateId(),
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    productStore.save(product);
    activityStore.log({
      type: "product_added",
      description: `Product "${product.name}" added`,
      userId: session!.userId,
      userName: session!.name,
      referenceId: product.id,
    });
    toast.success("Product added successfully");
    bump();
    return product;
  }, [session]);

  const updateProduct = useCallback((product: Product) => {
    productStore.save(product);
    activityStore.log({
      type: "product_updated",
      description: `Product "${product.name}" updated`,
      userId: session!.userId,
      userName: session!.name,
      referenceId: product.id,
    });
    toast.success("Product updated");
    bump();
  }, [session]);

  const deleteProduct = useCallback((id: string, name: string) => {
    productStore.delete(id);
    activityStore.log({
      type: "product_deleted",
      description: `Product "${name}" removed`,
      userId: session!.userId,
      userName: session!.name,
      referenceId: id,
    });
    toast.success("Product removed");
    bump();
  }, [session]);

  const adjustStock = useCallback((id: string, delta: number, productName: string) => {
    productStore.adjustStock(id, delta);
    activityStore.log({
      type: "stock_adjusted",
      description: `Stock adjusted for "${productName}": ${delta > 0 ? "+" : ""}${delta}`,
      userId: session!.userId,
      userName: session!.name,
      referenceId: id,
    });
    toast.success(`Stock updated`);
    bump();
  }, [session]);

  const searchProducts = useCallback((query: string, category?: ProductCategory): Product[] => {
    const all = productStore.getActive();
    const q = query.toLowerCase();
    return all.filter(p => {
      const matchQuery = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.barcode?.includes(q);
      const matchCat = !category || p.category === category;
      return matchQuery && matchCat;
    });
  }, [refresh]);

  return {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    searchProducts,
    refresh,
  };
}
