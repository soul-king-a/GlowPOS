import { useState, useCallback, useRef, useEffect } from "react";
import { productStore, customerStore } from "@/lib/storage";
import { useSales } from "@/hooks/useSales";
import type { CartItem, Product, Customer, PaymentMethod, Sale } from "@/types";
import { formatCurrency, CATEGORY_LABELS, PAYMENT_LABELS, truncate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  Search, Plus, Minus, Trash2, User, CreditCard, Smartphone,
  CheckCircle2, Printer, X, ScanBarcode, Star
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ReceiptModal from "@/components/features/ReceiptModal";

export default function POSPage() {
  const { processSale } = useSales();
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerResults, setCustomerResults] = useState<Customer[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [filterCat, setFilterCat] = useState<string>("all");
  const [processingPayment, setProcessingPayment] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Filter products
  const products = productStore.getActive().filter(p => {
    const matchQ = !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase()) || p.barcode?.includes(query);
    const matchCat = filterCat === "all" || p.category === filterCat;
    return matchQ && matchCat && p.quantity > 0;
  });

  const cartTotal = cart.reduce((s, i) => s + i.subtotal, 0);
  const change = parseFloat(amountPaid || "0") - cartTotal;
  const canComplete = cart.length > 0 && (paymentMethod !== "cash" || parseFloat(amountPaid || "0") >= cartTotal);

  // Customer search
  useEffect(() => {
    if (customerSearch.length < 2) { setCustomerResults([]); return; }
    const all = customerStore.getAll();
    setCustomerResults(all.filter(c =>
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.includes(customerSearch)
    ).slice(0, 5));
  }, [customerSearch]);

  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map(i => i.productId === product.id
          ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.unitPrice }
          : i
        );
      }
      return [...prev, {
        productId: product.id,
        productName: product.name,
        brand: product.brand,
        category: product.category,
        quantity: 1,
        unitPrice: product.sellingPrice,
        buyingPrice: product.buyingPrice,
        subtotal: product.sellingPrice,
      }];
    });
  }, []);

  const updateQty = useCallback((productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(i => {
        if (i.productId !== productId) return i;
        const newQty = Math.max(0, i.quantity + delta);
        if (newQty === 0) return null as unknown as CartItem;
        return { ...i, quantity: newQty, subtotal: newQty * i.unitPrice };
      }).filter(Boolean);
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
  }, []);

  const handleCheckout = async () => {
    if (!canComplete) return;
    setProcessingPayment(true);
    await new Promise(r => setTimeout(r, 400));
    const paid = paymentMethod === "cash" ? parseFloat(amountPaid) : cartTotal;
    const sale = processSale(
      cart, paymentMethod, paid,
      customer?.id, customer?.name, customer?.phone
    );
    setCompletedSale(sale);
    setShowReceipt(true);
    setCart([]);
    setAmountPaid("");
    setCustomer(null);
    setCustomerSearch("");
    setProcessingPayment(false);
    // Refresh products
  };

  const categories = ["all", "makeup", "skincare", "perfume", "hair", "nails", "tools"];

  return (
    <div className="flex h-full bg-background overflow-hidden">
      {/* Left — Product Grid */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden border-r border-border">
        {/* Search bar */}
        <div className="p-4 space-y-3 border-b border-border bg-card/50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              ref={searchRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by name, brand, or scan barcode..."
              className="pl-10 pr-10 h-10 bg-secondary border-border/60"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border",
                  filterCat === cat
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-secondary text-muted-foreground border-border/60 hover:border-primary/40 hover:text-foreground"
                )}
              >
                {cat === "all" ? "All Products" : CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS]}
              </button>
            ))}
          </div>
        </div>

        {/* Products grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <ScanBarcode className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {products.map(product => {
                const inCart = cart.find(i => i.productId === product.id);
                return (
                  <button
                    key={product.id}
                    onClick={() => addToCart(product)}
                    className={cn(
                      "pos-product-card text-left group relative",
                      inCart && "border-primary/50 bg-primary/5"
                    )}
                  >
                    {inCart && (
                      <div className="absolute top-2 right-2 w-5 h-5 brand-gradient rounded-full flex items-center justify-center">
                        <span className="text-white text-[10px] font-bold">{inCart.quantity}</span>
                      </div>
                    )}
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide truncate">
                      {product.brand}
                    </p>
                    <p className="text-sm font-semibold text-foreground mt-0.5 leading-tight line-clamp-2 min-h-[2.5rem]">
                      {product.name}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <p className="text-base font-bold text-primary">{formatCurrency(product.sellingPrice)}</p>
                      <span className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded-full border font-medium",
                        product.quantity <= product.lowStockThreshold
                          ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                          : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      )}>
                        {product.quantity} left
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right — Cart & Checkout */}
      <div className="w-80 xl:w-96 flex flex-col bg-card shrink-0">
        {/* Customer */}
        <div className="p-4 border-b border-border">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={customer ? `${customer.name} (${customer.phone})` : customerSearch}
              onChange={e => { setCustomerSearch(e.target.value); setCustomer(null); }}
              placeholder="Search customer by name/phone..."
              className="pl-10 h-9 text-sm bg-secondary border-border/60"
            />
            {customer && (
              <button onClick={() => { setCustomer(null); setCustomerSearch(""); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {customerResults.length > 0 && !customer && (
            <div className="mt-1 bg-popover border border-border rounded-lg overflow-hidden shadow-xl z-10">
              {customerResults.map(c => (
                <button key={c.id} onClick={() => { setCustomer(c); setCustomerSearch(""); setCustomerResults([]); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-accent text-left transition-colors">
                  <div className="w-7 h-7 brand-gradient rounded-full flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-bold">{c.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.phone} · <Star className="w-2.5 h-2.5 inline text-amber-400" /> {c.loyaltyPoints} pts</p>
                  </div>
                </button>
              ))}
            </div>
          )}
          {customer && (
            <div className="mt-2 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
              <Star className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs text-primary">{customer.loyaltyPoints} loyalty points · {customer.purchaseCount} purchases</span>
            </div>
          )}
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <p className="text-sm">Cart is empty</p>
              <p className="text-xs mt-1">Tap products to add them</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="flex items-center gap-2 p-3 rounded-lg bg-secondary/60">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">{formatCurrency(item.unitPrice)} each</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.productId, -1)} className="w-6 h-6 rounded-md bg-secondary hover:bg-accent flex items-center justify-center">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                  <button onClick={() => updateQty(item.productId, 1)} className="w-6 h-6 rounded-md bg-secondary hover:bg-accent flex items-center justify-center">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">{formatCurrency(item.subtotal)}</p>
                  <button onClick={() => removeItem(item.productId)} className="text-muted-foreground hover:text-destructive mt-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Payment section */}
        <div className="p-4 border-t border-border space-y-4 bg-card">
          <div className="flex items-center justify-between text-base font-bold">
            <span>Total</span>
            <span className="text-primary text-xl">{formatCurrency(cartTotal)}</span>
          </div>

          {/* Payment method */}
          <div className="grid grid-cols-3 gap-2">
            {(["cash", "mtn_momo", "orange_money"] as PaymentMethod[]).map(pm => (
              <button
                key={pm}
                onClick={() => setPaymentMethod(pm)}
                className={cn(
                  "py-2.5 px-2 rounded-lg border text-xs font-medium text-center transition-all",
                  paymentMethod === pm
                    ? "bg-primary/20 border-primary text-primary"
                    : "bg-secondary border-border/60 text-muted-foreground hover:border-primary/40"
                )}
              >
                {pm === "cash" ? "Cash" : pm === "mtn_momo" ? "MTN MoMo" : "Orange Money"}
              </button>
            ))}
          </div>

          {paymentMethod === "cash" && (
            <div className="space-y-2">
              <Input
                type="number"
                value={amountPaid}
                onChange={e => setAmountPaid(e.target.value)}
                placeholder="Amount received"
                className="h-10 bg-secondary border-border/60 text-base font-bold"
              />
              {parseFloat(amountPaid || "0") >= cartTotal && cartTotal > 0 && (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-xs text-emerald-400 font-medium">Change</span>
                  <span className="text-sm font-bold text-emerald-400">{formatCurrency(change)}</span>
                </div>
              )}
            </div>
          )}

          <Button
            onClick={handleCheckout}
            disabled={!canComplete || processingPayment || cart.length === 0}
            className="w-full h-12 brand-gradient text-white font-bold text-base shadow-lg shadow-brand-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processingPayment ? (
              <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Processing...</span>
            ) : (
              <span className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5" />Complete Sale</span>
            )}
          </Button>
        </div>
      </div>

      {/* Receipt modal */}
      {showReceipt && completedSale && (
        <ReceiptModal sale={completedSale} onClose={() => setShowReceipt(false)} />
      )}
    </div>
  );
}
