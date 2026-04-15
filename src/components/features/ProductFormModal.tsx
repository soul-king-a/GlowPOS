import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Product, ProductCategory } from "@/types";
import { CATEGORY_LABELS } from "@/lib/utils";
import { useInventory } from "@/hooks/useInventory";
import { supplierStore } from "@/lib/storage";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  name: z.string().min(2, "Name required"),
  brand: z.string().min(1, "Brand required"),
  category: z.string().min(1),
  buyingPrice: z.coerce.number().min(1, "Required"),
  sellingPrice: z.coerce.number().min(1, "Required"),
  quantity: z.coerce.number().min(0),
  lowStockThreshold: z.coerce.number().min(0),
  expiryDate: z.string().optional(),
  barcode: z.string().optional(),
  supplierId: z.string().optional(),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  product: Product | null;
  onClose: () => void;
}

export default function ProductFormModal({ product, onClose }: Props) {
  const { addProduct, updateProduct } = useInventory();
  const suppliers = supplierStore.getAll();
  const isEdit = !!product;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: product ? {
      name: product.name,
      brand: product.brand,
      category: product.category,
      buyingPrice: product.buyingPrice,
      sellingPrice: product.sellingPrice,
      quantity: product.quantity,
      lowStockThreshold: product.lowStockThreshold,
      expiryDate: product.expiryDate,
      barcode: product.barcode,
      supplierId: product.supplierId,
      description: product.description,
    } : {
      quantity: 0,
      lowStockThreshold: 5,
    },
  });

  const onSubmit = (data: FormData) => {
    const supplier = suppliers.find(s => s.id === data.supplierId);
    if (isEdit && product) {
      updateProduct({
        ...product,
        ...data,
        category: data.category as ProductCategory,
        supplierName: supplier?.name,
        expiryDate: data.expiryDate || undefined,
        barcode: data.barcode || undefined,
      });
    } else {
      addProduct({
        ...data,
        category: data.category as ProductCategory,
        supplierName: supplier?.name,
        expiryDate: data.expiryDate || undefined,
        barcode: data.barcode || undefined,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-xl shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <h2 className="text-lg font-bold">{isEdit ? "Edit Product" : "Add New Product"}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label className="text-sm">Product Name *</Label>
              <Input {...register("name")} placeholder="e.g. MAC Ruby Woo Lipstick" className="bg-secondary" />
              {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Brand *</Label>
              <Input {...register("brand")} placeholder="e.g. MAC" className="bg-secondary" />
              {errors.brand && <p className="text-destructive text-xs">{errors.brand.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Category *</Label>
              <select {...register("category")} className="w-full h-10 px-3 rounded-lg bg-secondary border border-border text-foreground text-sm">
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Buying Price (FCFA) *</Label>
              <Input {...register("buyingPrice")} type="number" placeholder="0" className="bg-secondary" />
              {errors.buyingPrice && <p className="text-destructive text-xs">{errors.buyingPrice.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Selling Price (FCFA) *</Label>
              <Input {...register("sellingPrice")} type="number" placeholder="0" className="bg-secondary" />
              {errors.sellingPrice && <p className="text-destructive text-xs">{errors.sellingPrice.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Quantity in Stock</Label>
              <Input {...register("quantity")} type="number" placeholder="0" className="bg-secondary" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Low Stock Alert Threshold</Label>
              <Input {...register("lowStockThreshold")} type="number" placeholder="5" className="bg-secondary" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Barcode</Label>
              <Input {...register("barcode")} placeholder="e.g. 041554489477" className="bg-secondary" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Expiry Date</Label>
              <Input {...register("expiryDate")} type="date" className="bg-secondary" />
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label className="text-sm">Supplier</Label>
              <select {...register("supplierId")} className="w-full h-10 px-3 rounded-lg bg-secondary border border-border text-foreground text-sm">
                <option value="">Select supplier...</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label className="text-sm">Description</Label>
              <textarea
                {...register("description")}
                placeholder="Optional product description..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1 brand-gradient text-white">
              {isEdit ? "Save Changes" : "Add Product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
