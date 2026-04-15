import { useState, useMemo } from "react";
import { useCustomers } from "@/hooks/useCustomers";
import type { Customer } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Search, Plus, Edit2, Trash2, Star, Phone, Mail, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CustomerFormModal from "@/components/features/CustomerFormModal";
import CustomerHistoryModal from "@/components/features/CustomerHistoryModal";

export default function CustomersPage() {
  const { getAll, deleteCustomer, refresh } = useCustomers();
  const [query, setQuery] = useState("");
  const [editCustomer, setEditCustomer] = useState<Customer | null | "new">(null);
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);

  const customers = useMemo(() => {
    const list = getAll();
    if (!query) return list;
    const q = query.toLowerCase();
    return list.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email?.toLowerCase().includes(q));
  }, [refresh, query]);

  const totalLoyalty = customers.reduce((s, c) => s + c.loyaltyPoints, 0);
  const totalSpent = customers.reduce((s, c) => s + c.totalSpent, 0);

  return (
    <div className="p-4 lg:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{customers.length} registered · {formatCurrency(totalSpent)} total revenue</p>
        </div>
        <Button onClick={() => setEditCustomer("new")} className="brand-gradient text-white gap-2 shadow-lg shadow-brand-500/20">
          <Plus className="w-4 h-4" />
          Add Customer
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-5 border border-blue-500/20">
          <p className="text-xs text-muted-foreground">Total Customers</p>
          <p className="text-2xl font-bold text-blue-400 mt-1">{customers.length}</p>
        </div>
        <div className="glass-card p-5 border border-amber-500/20">
          <p className="text-xs text-muted-foreground">Total Loyalty Points</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{totalLoyalty.toLocaleString()}</p>
        </div>
        <div className="glass-card p-5 border border-emerald-500/20">
          <p className="text-xs text-muted-foreground">Total Revenue</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{formatCurrency(totalSpent)}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, phone, or email..." className="pl-9 bg-secondary border-border/60" />
        {query && (
          <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Customer cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {customers.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-muted-foreground">No customers found</div>
        ) : (
          customers.map(c => (
            <div key={c.id} className="glass-card p-5 space-y-4 hover:border-border transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 brand-gradient rounded-full flex items-center justify-center shrink-0">
                    <span className="text-white font-bold">{c.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{c.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{c.phone}</p>
                    </div>
                    {c.email && (
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">{c.email}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setEditCustomer(c)} className="w-7 h-7 rounded flex items-center justify-center hover:bg-accent text-muted-foreground hover:text-foreground">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteCustomer(c.id)} className="w-7 h-7 rounded flex items-center justify-center hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 rounded-lg bg-secondary/60">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="w-3 h-3 text-amber-400" />
                    <p className="text-sm font-bold text-amber-400">{c.loyaltyPoints}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Points</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-secondary/60">
                  <p className="text-sm font-bold text-blue-400">{c.purchaseCount}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Purchases</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-secondary/60">
                  <p className="text-sm font-bold text-emerald-400 truncate">{formatCurrency(c.totalSpent).replace(" FCFA", "")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Spent</p>
                </div>
              </div>

              <button
                onClick={() => setHistoryCustomer(c)}
                className="w-full py-2 rounded-lg bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground text-xs font-medium transition-colors"
              >
                View Purchase History
              </button>
            </div>
          ))
        )}
      </div>

      {editCustomer !== null && (
        <CustomerFormModal
          customer={editCustomer === "new" ? null : editCustomer}
          onClose={() => setEditCustomer(null)}
        />
      )}
      {historyCustomer && (
        <CustomerHistoryModal customer={historyCustomer} onClose={() => setHistoryCustomer(null)} />
      )}
    </div>
  );
}
