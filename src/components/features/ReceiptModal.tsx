import type { Sale } from "@/types";
import { formatCurrency, formatDateTime, PAYMENT_LABELS } from "@/lib/utils";
import { X, Printer, CheckCircle2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  sale: Sale;
  onClose: () => void;
}

export default function ReceiptModal({ sale, onClose }: Props) {
  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-500/20 border border-emerald-500/30 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Sale Complete!</p>
              <p className="text-xs text-muted-foreground">{sale.receiptNumber}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt content */}
        <div className="p-5 space-y-4 font-mono text-sm max-h-[60vh] overflow-y-auto">
          {/* Shop info */}
          <div className="text-center border-b border-dashed border-border pb-3">
            <p className="text-lg font-bold text-foreground font-sans">GlowShop</p>
            <p className="text-xs text-muted-foreground">Cosmetics & Beauty Retail</p>
            <p className="text-xs text-muted-foreground">Tel: +237 600 000 000</p>
          </div>

          {/* Meta */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date:</span>
              <span>{formatDateTime(sale.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Receipt:</span>
              <span>{sale.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cashier:</span>
              <span>{sale.cashierName}</span>
            </div>
            {sale.customerName && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Customer:</span>
                <span>{sale.customerName}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment:</span>
              <span>{PAYMENT_LABELS[sale.paymentMethod]}</span>
            </div>
          </div>

          {/* Items */}
          <div className="border-t border-dashed border-border pt-3 space-y-2">
            {sale.items.map((item, i) => (
              <div key={i} className="space-y-0.5">
                <p className="font-medium text-foreground text-xs leading-tight">{item.productName}</p>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{item.quantity} × {formatCurrency(item.unitPrice)}</span>
                  <span className="text-foreground font-medium">{formatCurrency(item.subtotal)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-dashed border-border pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal:</span>
              <span>{formatCurrency(sale.subtotal)}</span>
            </div>
            <div className="flex justify-between font-bold text-base font-sans border-t border-border pt-2 mt-2">
              <span>TOTAL</span>
              <span className="text-primary">{formatCurrency(sale.total)}</span>
            </div>
            {sale.paymentMethod === "cash" && (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Paid:</span>
                  <span>{formatCurrency(sale.amountPaid)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Change:</span>
                  <span className="text-emerald-400">{formatCurrency(sale.change)}</span>
                </div>
              </>
            )}
          </div>

          {/* Loyalty */}
          {sale.loyaltyPointsEarned > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <p className="text-xs text-amber-400">+{sale.loyaltyPointsEarned} loyalty points earned!</p>
            </div>
          )}

          {/* Footer */}
          <div className="text-center border-t border-dashed border-border pt-3">
            <p className="text-xs text-muted-foreground">Thank you for shopping at GlowShop!</p>
            <p className="text-xs text-muted-foreground">Powered by GlowPOS</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-border flex gap-3">
          <Button variant="outline" onClick={handlePrint} className="flex-1 gap-2">
            <Printer className="w-4 h-4" />
            Print
          </Button>
          <Button onClick={onClose} className="flex-1 brand-gradient text-white">
            New Sale
          </Button>
        </div>
      </div>
    </div>
  );
}
