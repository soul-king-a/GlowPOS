import { useState } from "react";
import type { Product } from "@/types";
import { useInventory } from "@/hooks/useInventory";
import { formatCurrency } from "@/lib/utils";
import { X, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  product: Product;
  onClose: () => void;
}

export default function StockAdjustModal({ product, onClose }: Props) {
  const { adjustStock } = useInventory();
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [amount, setAmount] = useState("1");
  const [reason, setReason] = useState("");

  const delta = parseInt(amount || "0");
  const newQty = mode === "add" ? product.quantity + delta : Math.max(0, product.quantity - delta);

  const handleSubmit = () => {
    if (!delta) return;
    adjustStock(product.id, mode === "add" ? delta : -delta, product.name);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-bold">Adjust Stock</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3 rounded-lg bg-secondary/60">
            <p className="font-medium text-sm">{product.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{product.brand} · Current stock: <strong>{product.quantity}</strong></p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setMode("add")}
              className={`py-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${mode === "add" ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" : "bg-secondary border-border text-muted-foreground hover:border-border"}`}
            >
              <Plus className="w-4 h-4" /> Add Stock
            </button>
            <button
              onClick={() => setMode("remove")}
              className={`py-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${mode === "remove" ? "bg-red-500/20 border-red-500 text-red-400" : "bg-secondary border-border text-muted-foreground hover:border-border"}`}
            >
              <Minus className="w-4 h-4" /> Remove Stock
            </button>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm">Quantity</Label>
            <Input
              type="number"
              min="1"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="bg-secondary text-center text-lg font-bold"
            />
          </div>

          <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-secondary/60">
            <span className="text-sm text-muted-foreground">New quantity:</span>
            <span className={`text-lg font-bold ${newQty <= product.lowStockThreshold ? "text-amber-400" : "text-emerald-400"}`}>{newQty}</span>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button onClick={handleSubmit} className="flex-1 brand-gradient text-white">
              Confirm
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
