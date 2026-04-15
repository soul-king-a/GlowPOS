import type { Customer } from "@/types";
import { saleStore } from "@/lib/storage";
import { formatCurrency, formatDateTime, PAYMENT_LABELS } from "@/lib/utils";
import { X, Star, ShoppingBag } from "lucide-react";

interface Props {
  customer: Customer;
  onClose: () => void;
}

export default function CustomerHistoryModal({ customer, onClose }: Props) {
  const sales = saleStore.getAll()
    .filter(s => s.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl animate-fade-in max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 brand-gradient rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">{customer.name.charAt(0)}</span>
            </div>
            <div>
              <h2 className="text-base font-bold">{customer.name}</h2>
              <p className="text-xs text-muted-foreground">{customer.phone}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 p-4 border-b border-border">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <Star className="w-4 h-4 text-amber-400" />
              <p className="text-lg font-bold text-amber-400">{customer.loyaltyPoints}</p>
            </div>
            <p className="text-xs text-muted-foreground">Loyalty Points</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-blue-400">{customer.purchaseCount}</p>
            <p className="text-xs text-muted-foreground">Total Purchases</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-emerald-400">{formatCurrency(customer.totalSpent)}</p>
            <p className="text-xs text-muted-foreground">Total Spent</p>
          </div>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Purchase History</h3>
          {sales.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No purchases recorded yet</p>
            </div>
          ) : (
            sales.map(sale => (
              <div key={sale.id} className="glass-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{sale.receiptNumber}</p>
                  <p className="text-sm font-bold text-primary">{formatCurrency(sale.total)}</p>
                </div>
                <p className="text-xs text-muted-foreground">{formatDateTime(sale.createdAt)} · {PAYMENT_LABELS[sale.paymentMethod]}</p>
                <div className="space-y-1">
                  {sale.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs text-muted-foreground">
                      <span>{item.productName} × {item.quantity}</span>
                      <span>{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
                {sale.loyaltyPointsEarned > 0 && (
                  <div className="flex items-center gap-1 text-xs text-amber-400">
                    <Star className="w-3 h-3" />
                    +{sale.loyaltyPointsEarned} points earned
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
