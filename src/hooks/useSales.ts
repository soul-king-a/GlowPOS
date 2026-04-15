import { useCallback } from "react";
import { saleStore, productStore, customerStore, activityStore } from "@/lib/storage";
import type { Sale, CartItem, PaymentMethod } from "@/types";
import { generateId, generateReceiptNumber, getLoyaltyPoints } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";

export function useSales() {
  const { session } = useAuthStore();

  const processSale = useCallback((
    items: CartItem[],
    paymentMethod: PaymentMethod,
    amountPaid: number,
    customerId?: string,
    customerName?: string,
    customerPhone?: string,
    notes?: string,
  ): Sale => {
    const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
    const total = subtotal;
    const change = amountPaid - total;
    const loyaltyPointsEarned = getLoyaltyPoints(total);

    const saleItems = items.map(item => ({
      ...item,
      profit: (item.unitPrice - item.buyingPrice) * item.quantity,
    }));

    const sale: Sale = {
      id: generateId(),
      receiptNumber: generateReceiptNumber(),
      items: saleItems,
      subtotal,
      total,
      amountPaid,
      change,
      paymentMethod,
      customerId,
      customerName,
      customerPhone,
      loyaltyPointsEarned,
      cashierId: session!.userId,
      cashierName: session!.name,
      notes,
      createdAt: new Date().toISOString(),
    };

    // Save sale
    saleStore.save(sale);

    // Deduct stock
    items.forEach(item => productStore.adjustStock(item.productId, -item.quantity));

    // Update customer loyalty
    if (customerId) {
      customerStore.addLoyaltyPoints(customerId, loyaltyPointsEarned, total);
    }

    // Log
    activityStore.log({
      type: "sale_created",
      description: `Sale ${sale.receiptNumber} — ${total.toLocaleString()} FCFA`,
      userId: session!.userId,
      userName: session!.name,
      referenceId: sale.id,
      metadata: { total, itemCount: items.length, paymentMethod },
    });

    toast.success(`Sale completed — ${sale.receiptNumber}`);
    return sale;
  }, [session]);

  const getSales = useCallback(() => saleStore.getAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt)), []);
  const getToday = useCallback(() => saleStore.getToday(), []);
  const getByRange = useCallback((from: string, to: string) => saleStore.getByDateRange(from, to), []);

  return { processSale, getSales, getToday, getByRange };
}
