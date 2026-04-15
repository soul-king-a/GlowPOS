import type { Sale, PaymentMethod } from "@/types";
import { productStore } from "@/lib/storage";
import { getDaysUntilExpiry } from "@/lib/utils";

export interface SalesSummary {
  totalSales: number;
  totalRevenue: number;
  totalProfit: number;
  totalCost: number;
  paymentBreakdown: Record<PaymentMethod, { count: number; amount: number }>;
}

export interface ProductSalesItem {
  productId: string;
  productName: string;
  brand: string;
  category: string;
  totalQty: number;
  totalRevenue: number;
  totalProfit: number;
}

export function computeSalesSummary(sales: Sale[]): SalesSummary {
  const breakdown: Record<PaymentMethod, { count: number; amount: number }> = {
    cash: { count: 0, amount: 0 },
    mtn_momo: { count: 0, amount: 0 },
    orange_money: { count: 0, amount: 0 },
  };

  let totalRevenue = 0;
  let totalProfit = 0;
  let totalCost = 0;

  sales.forEach(sale => {
    totalRevenue += sale.total;
    sale.items.forEach(item => {
      totalProfit += item.profit;
      totalCost += item.buyingPrice * item.quantity;
    });
    breakdown[sale.paymentMethod].count++;
    breakdown[sale.paymentMethod].amount += sale.total;
  });

  return {
    totalSales: sales.length,
    totalRevenue,
    totalProfit,
    totalCost,
    paymentBreakdown: breakdown,
  };
}

export function computeProductSales(sales: Sale[]): ProductSalesItem[] {
  const map = new Map<string, ProductSalesItem>();

  sales.forEach(sale => {
    sale.items.forEach(item => {
      const existing = map.get(item.productId);
      if (existing) {
        existing.totalQty += item.quantity;
        existing.totalRevenue += item.subtotal;
        existing.totalProfit += item.profit;
      } else {
        map.set(item.productId, {
          productId: item.productId,
          productName: item.productName,
          brand: item.brand,
          category: item.category,
          totalQty: item.quantity,
          totalRevenue: item.subtotal,
          totalProfit: item.profit,
        });
      }
    });
  });

  return Array.from(map.values()).sort((a, b) => b.totalRevenue - a.totalRevenue);
}

export function getInventoryReport() {
  const products = productStore.getActive();
  const today = new Date().toISOString().split("T")[0];

  return products.map(p => {
    const daysLeft = p.expiryDate ? getDaysUntilExpiry(p.expiryDate) : null;
    return {
      ...p,
      stockValue: p.quantity * p.buyingPrice,
      retailValue: p.quantity * p.sellingPrice,
      potentialProfit: p.quantity * (p.sellingPrice - p.buyingPrice),
      isLowStock: p.quantity <= p.lowStockThreshold,
      isExpired: daysLeft !== null && daysLeft < 0,
      isNearExpiry: daysLeft !== null && daysLeft >= 0 && daysLeft <= 30,
      daysLeft,
    };
  });
}

export function getExpiryReport() {
  return getInventoryReport().filter(p => p.isExpired || p.isNearExpiry || (p.daysLeft !== null && p.daysLeft <= 60));
}

export function groupSalesByDate(sales: Sale[]): { date: string; revenue: number; profit: number; count: number }[] {
  const map = new Map<string, { revenue: number; profit: number; count: number }>();

  sales.forEach(sale => {
    const date = sale.createdAt.split("T")[0];
    const existing = map.get(date) || { revenue: 0, profit: 0, count: 0 };
    const profit = sale.items.reduce((s, i) => s + i.profit, 0);
    map.set(date, {
      revenue: existing.revenue + sale.total,
      profit: existing.profit + profit,
      count: existing.count + 1,
    });
  });

  return Array.from(map.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function exportToCSV(headers: string[], rows: (string | number)[][], filename: string): void {
  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
