import { useState, useMemo } from "react";
import { useInventory } from "@/hooks/useInventory";
import type { Product, ProductCategory } from "@/types";
import { formatCurrency, formatDate, CATEGORY_LABELS, isExpired, isNearExpiry, getDaysUntilExpiry } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  Search, Plus, Filter, Package, AlertTriangle, Edit2, Trash2, ChevronUp, ChevronDown, X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/authStore";
import ProductFormModal from "@/components/features/ProductFormModal";
import StockAdjustModal from "@/components/features/StockAdjustModal";

type SortKey = "name" | "quantity" | "sellingPrice" | "category";

export default function InventoryPage() {
  const { getProducts, deleteProduct, refresh } = useInventory();
  const { hasRole } = useAuthStore();
  const isAdmin = hasRole("admin");

  const [query, setQuery] = useState("");
  const [filterCat, setFilterCat] = useState<ProductCategory | "all">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "low" | "expiring" | "expired">("all");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [editProduct, setEditProduct] = useState<Product | null | "new">(null);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);

  const products = useMemo(() => {
    let list = getProducts();
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.barcode?.includes(q));
    }
    if (filterCat !== "all") list = list.filter(p => p.category === filterCat);
    if (filterStatus === "low") list = list.filter(p => p.quantity <= p.lowStockThreshold);
    if (filterStatus === "expiring") list = list.filter(p => p.expiryDate && isNearExpiry(p.expiryDate, 30));
    if (filterStatus === "expired") list = list.filter(p => p.expiryDate && isExpired(p.expiryDate));

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "quantity") cmp = a.quantity - b.quantity;
      else if (sortKey === "sellingPrice") cmp = a.sellingPrice - b.sellingPrice;
      else if (sortKey === "category") cmp = a.category.localeCompare(b.category);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [refresh, query, filterCat, filterStatus, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const SortIcon = ({ k }: { k: SortKey }) => (
    <span className="ml-1 inline-flex flex-col opacity-50">
      {sortKey === k ? (sortDir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />) : <ChevronUp className="w-3 h-3" />}
    </span>
  );

  const stats = useMemo(() => {
    const all = getProducts();
    return {
      total: all.length,
      lowStock: all.filter(p => p.quantity <= p.lowStockThreshold).length,
      expired: all.filter(p => p.expiryDate && isExpired(p.expiryDate)).length,
      nearExpiry: all.filter(p => p.expiryDate && isNearExpiry(p.expiryDate, 30)).length,
      stockValue: all.reduce((s, p) => s + p.quantity * p.buyingPrice, 0),
    };
  }, [refresh]);

  return (
    <div className="p-4 lg:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{stats.total} products · Stock value {formatCurrency(stats.stockValue)}</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setEditProduct("new")} className="brand-gradient text-white gap-2 shadow-lg shadow-brand-500/20">
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Products", value: stats.total, color: "text-blue-400" },
          { label: "Low Stock", value: stats.lowStock, color: "text-amber-400", filter: "low" as const },
          { label: "Expiring (30d)", value: stats.nearExpiry, color: "text-orange-400", filter: "expiring" as const },
          { label: "Expired", value: stats.expired, color: "text-red-400", filter: "expired" as const },
        ].map(s => (
          <button
            key={s.label}
            onClick={() => s.filter && setFilterStatus(filterStatus === s.filter ? "all" : s.filter)}
            className={cn(
              "glass-card p-4 text-left transition-all",
              s.filter && filterStatus === s.filter && "border-primary/40 bg-primary/5"
            )}
          >
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products..." className="pl-9 bg-secondary border-border/60" />
        </div>
        <select
          value={filterCat}
          onChange={e => setFilterCat(e.target.value as ProductCategory | "all")}
          className="h-10 px-3 rounded-lg bg-secondary border border-border/60 text-foreground text-sm"
        >
          <option value="all">All Categories</option>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {(query || filterCat !== "all" || filterStatus !== "all") && (
          <Button variant="outline" onClick={() => { setQuery(""); setFilterCat("all"); setFilterStatus("all"); }} className="gap-2 text-muted-foreground">
            <X className="w-4 h-4" /> Clear
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => toggleSort("name")}>
                  Product <SortIcon k="name" />
                </th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => toggleSort("category")}>
                  Category <SortIcon k="category" />
                </th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => toggleSort("quantity")}>
                  Stock <SortIcon k="quantity" />
                </th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => toggleSort("sellingPrice")}>
                  Selling Price <SortIcon k="sellingPrice" />
                </th>
                {isAdmin && <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Buying Price</th>}
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Expiry</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No products found
                  </td>
                </tr>
              ) : (
                products.map(p => {
                  const expired = p.expiryDate && isExpired(p.expiryDate);
                  const nearExpiry = p.expiryDate && isNearExpiry(p.expiryDate, 30);
                  const lowStock = p.quantity <= p.lowStockThreshold;
                  const daysLeft = p.expiryDate ? getDaysUntilExpiry(p.expiryDate) : null;

                  return (
                    <tr key={p.id} className="hover:bg-secondary/40 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.brand} {p.barcode ? `· ${p.barcode}` : ""}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge-category">{CATEGORY_LABELS[p.category]}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={cn(
                          "font-bold",
                          p.quantity === 0 ? "text-red-400" : lowStock ? "text-amber-400" : "text-foreground"
                        )}>{p.quantity}</span>
                        <span className="text-xs text-muted-foreground ml-1">(min {p.lowStockThreshold})</span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-primary">{formatCurrency(p.sellingPrice)}</td>
                      {isAdmin && <td className="px-4 py-3 text-right text-muted-foreground">{formatCurrency(p.buyingPrice)}</td>}
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {p.expiryDate ? (
                          <span className={cn(expired ? "text-red-400" : nearExpiry ? "text-orange-400" : "")}>
                            {formatDate(p.expiryDate)}
                            {daysLeft !== null && <span className="ml-1">({daysLeft < 0 ? "expired" : `${daysLeft}d`})</span>}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {expired ? <span className="badge-expired">Expired</span> :
                           nearExpiry ? <span className="badge-expiring">Expiring</span> : null}
                          {lowStock && !expired && <span className="badge-low-stock">Low Stock</span>}
                          {!expired && !nearExpiry && !lowStock && p.quantity > 0 && <span className="badge-in-stock">In Stock</span>}
                          {p.quantity === 0 && !expired && <span className="badge-expired">Out of Stock</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isAdmin && (
                            <button
                              onClick={() => setAdjustProduct(p)}
                              className="text-xs px-2 py-1 rounded bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                            >
                              Stock
                            </button>
                          )}
                          {isAdmin && (
                            <button onClick={() => setEditProduct(p)} className="w-7 h-7 rounded flex items-center justify-center hover:bg-accent text-muted-foreground hover:text-foreground">
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {isAdmin && (
                            <button onClick={() => deleteProduct(p.id, p.name)} className="w-7 h-7 rounded flex items-center justify-center hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {editProduct !== null && (
        <ProductFormModal
          product={editProduct === "new" ? null : editProduct}
          onClose={() => setEditProduct(null)}
        />
      )}
      {adjustProduct && (
        <StockAdjustModal product={adjustProduct} onClose={() => setAdjustProduct(null)} />
      )}
    </div>
  );
}
