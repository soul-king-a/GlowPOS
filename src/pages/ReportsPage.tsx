import { useState, useMemo } from "react";
import { useSales } from "@/hooks/useSales";
import { formatCurrency, formatDate, formatDateTime, PAYMENT_LABELS, CATEGORY_LABELS, todayISO, startOfWeekISO, startOfMonthISO } from "@/lib/utils";
import {
  computeSalesSummary, computeProductSales, getInventoryReport, getExpiryReport,
  groupSalesByDate, exportToCSV
} from "@/lib/reports";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { Download, TrendingUp, DollarSign, ShoppingCart, Package, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

type TabId = "sales" | "products" | "inventory" | "expiry";
type PeriodId = "today" | "week" | "month" | "custom";

const COLORS = ["hsl(345 87% 60%)", "hsl(210 100% 60%)", "hsl(142 70% 45%)", "hsl(38 95% 55%)"];

export default function ReportsPage() {
  const { getByRange } = useSales();
  const [tab, setTab] = useState<TabId>("sales");
  const [period, setPeriod] = useState<PeriodId>("today");
  const [customFrom, setCustomFrom] = useState(todayISO());
  const [customTo, setCustomTo] = useState(todayISO());

  const { from, to } = useMemo(() => {
    const t = todayISO();
    if (period === "today") return { from: t, to: t };
    if (period === "week") return { from: startOfWeekISO(), to: t };
    if (period === "month") return { from: startOfMonthISO(), to: t };
    return { from: customFrom, to: customTo };
  }, [period, customFrom, customTo]);

  const sales = useMemo(() => getByRange(from, to), [from, to]);
  const summary = useMemo(() => computeSalesSummary(sales), [sales]);
  const productSales = useMemo(() => computeProductSales(sales), [sales]);
  const inventoryData = useMemo(() => getInventoryReport(), []);
  const expiryData = useMemo(() => getExpiryReport(), []);
  const chartData = useMemo(() => groupSalesByDate(sales), [sales]);

  const paymentChartData = Object.entries(summary.paymentBreakdown).map(([k, v]) => ({
    name: PAYMENT_LABELS[k as keyof typeof PAYMENT_LABELS],
    value: v.amount,
    count: v.count,
  })).filter(d => d.value > 0);

  const tabs: { id: TabId; label: string }[] = [
    { id: "sales", label: "Sales Report" },
    { id: "products", label: "Product Performance" },
    { id: "inventory", label: "Inventory Report" },
    { id: "expiry", label: "Expiry Report" },
  ];

  const exportSales = () => {
    exportToCSV(
      ["Receipt No", "Date", "Customer", "Items", "Total", "Payment", "Profit"],
      sales.map(s => [
        s.receiptNumber,
        formatDateTime(s.createdAt),
        s.customerName || "Walk-in",
        s.items.length,
        s.total,
        PAYMENT_LABELS[s.paymentMethod],
        s.items.reduce((sum, i) => sum + i.profit, 0),
      ]),
      `sales-report-${from}-to-${to}.csv`
    );
  };

  const exportProductSales = () => {
    exportToCSV(
      ["Product", "Brand", "Category", "Qty Sold", "Revenue", "Profit"],
      productSales.map(p => [p.productName, p.brand, p.category, p.totalQty, p.totalRevenue, p.totalProfit]),
      `product-performance-${from}-to-${to}.csv`
    );
  };

  const exportInventory = () => {
    exportToCSV(
      ["Product", "Brand", "Category", "Stock", "Buying Price", "Selling Price", "Stock Value"],
      inventoryData.map(p => [p.name, p.brand, CATEGORY_LABELS[p.category], p.quantity, p.buyingPrice, p.sellingPrice, p.stockValue]),
      `inventory-report.csv`
    );
  };

  const exportExpiry = () => {
    exportToCSV(
      ["Product", "Brand", "Qty", "Expiry Date", "Days Left", "Status"],
      expiryData.map(p => [
        p.name, p.brand, p.quantity,
        p.expiryDate || "—",
        p.daysLeft !== null ? p.daysLeft : "—",
        p.isExpired ? "EXPIRED" : p.isNearExpiry ? "NEAR EXPIRY" : "WARNING"
      ]),
      `expiry-report.csv`
    );
  };

  return (
    <div className="p-4 lg:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Business intelligence and performance tracking</p>
        </div>
      </div>

      {/* Period selector */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
          {(["today", "week", "month", "custom"] as PeriodId[]).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${period === p ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              {p === "today" ? "Today" : p === "week" ? "This Week" : p === "month" ? "This Month" : "Custom"}
            </button>
          ))}
        </div>
        {period === "custom" && (
          <div className="flex items-center gap-2">
            <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)}
              className="h-9 px-3 rounded-lg bg-secondary border border-border text-sm text-foreground" />
            <span className="text-muted-foreground text-sm">to</span>
            <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)}
              className="h-9 px-3 rounded-lg bg-secondary border border-border text-sm text-foreground" />
          </div>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Revenue", value: formatCurrency(summary.totalRevenue), icon: DollarSign, color: "text-emerald-400", border: "border-emerald-500/20" },
          { label: "Gross Profit", value: formatCurrency(summary.totalProfit), icon: TrendingUp, color: "text-brand-400", border: "border-brand-500/20" },
          { label: "Transactions", value: summary.totalSales, icon: ShoppingCart, color: "text-blue-400", border: "border-blue-500/20" },
          { label: "Cost of Goods", value: formatCurrency(summary.totalCost), icon: Package, color: "text-violet-400", border: "border-violet-500/20" },
        ].map(s => (
          <div key={s.label} className={`glass-card p-4 border ${s.border}`}>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Sales */}
      {tab === "sales" && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <Button variant="outline" onClick={exportSales} className="gap-2 text-sm">
              <Download className="w-4 h-4" />Export CSV
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-card p-5">
              <h3 className="font-semibold mb-4 text-sm">Revenue vs Profit</h3>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 18%)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215 20% 55%)" }} tickFormatter={d => d.slice(5)} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(215 20% 55%)" }} width={70} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{ background: "hsl(222 40% 10%)", border: "1px solid hsl(222 30% 18%)", borderRadius: 8 }}
                      formatter={(v: number) => [formatCurrency(v)]}
                    />
                    <Bar dataKey="revenue" name="Revenue" fill="hsl(345 87% 60%)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="profit" name="Profit" fill="hsl(142 70% 45%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-center text-muted-foreground text-sm py-12">No sales data for period</p>}
            </div>
            <div className="glass-card p-5">
              <h3 className="font-semibold mb-4 text-sm">Payment Methods</h3>
              {paymentChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={paymentChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" nameKey="name">
                      {paymentChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Legend iconType="circle" iconSize={8} formatter={(value) => <span style={{ fontSize: 12, color: "hsl(215 20% 55%)" }}>{value}</span>} />
                    <Tooltip contentStyle={{ background: "hsl(222 40% 10%)", border: "1px solid hsl(222 30% 18%)", borderRadius: 8 }}
                      formatter={(v: number) => [formatCurrency(v)]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-center text-muted-foreground text-sm py-12">No data</p>}
            </div>
          </div>

          {/* Transactions table */}
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Receipt</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Date & Time</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Customer</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Payment</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Revenue</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sales.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">No sales in selected period</td></tr>
                  ) : (
                    sales.map(s => (
                      <tr key={s.id} className="hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs">{s.receiptNumber}</td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{formatDateTime(s.createdAt)}</td>
                        <td className="px-4 py-3">{s.customerName || "Walk-in"}</td>
                        <td className="px-4 py-3 text-xs">{PAYMENT_LABELS[s.paymentMethod]}</td>
                        <td className="px-4 py-3 text-right font-semibold text-emerald-400">{formatCurrency(s.total)}</td>
                        <td className="px-4 py-3 text-right font-semibold text-brand-400">{formatCurrency(s.items.reduce((sum, i) => sum + i.profit, 0))}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Product Performance */}
      {tab === "products" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="outline" onClick={exportProductSales} className="gap-2 text-sm">
              <Download className="w-4 h-4" />Export CSV
            </Button>
          </div>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">#</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Product</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Category</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Qty Sold</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Revenue</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Profit</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {productSales.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">No product sales data</td></tr>
                  ) : (
                    productSales.map((p, idx) => (
                      <tr key={p.productId} className="hover:bg-secondary/30">
                        <td className="px-4 py-3 text-muted-foreground font-bold">{idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{p.productName}</p>
                          <p className="text-xs text-muted-foreground">{p.brand}</p>
                        </td>
                        <td className="px-4 py-3"><span className="badge-category">{CATEGORY_LABELS[p.category as keyof typeof CATEGORY_LABELS] || p.category}</span></td>
                        <td className="px-4 py-3 text-right font-bold text-blue-400">{p.totalQty}</td>
                        <td className="px-4 py-3 text-right font-semibold text-emerald-400">{formatCurrency(p.totalRevenue)}</td>
                        <td className="px-4 py-3 text-right font-semibold text-brand-400">{formatCurrency(p.totalProfit)}</td>
                        <td className="px-4 py-3 text-right text-muted-foreground">
                          {p.totalRevenue > 0 ? `${Math.round((p.totalProfit / p.totalRevenue) * 100)}%` : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Inventory */}
      {tab === "inventory" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="outline" onClick={exportInventory} className="gap-2 text-sm">
              <Download className="w-4 h-4" />Export CSV
            </Button>
          </div>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Product</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Category</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Stock</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Buying Price</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Selling Price</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Stock Value</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Potential Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {inventoryData.map(p => (
                    <tr key={p.id} className="hover:bg-secondary/30">
                      <td className="px-4 py-3">
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.brand}</p>
                      </td>
                      <td className="px-4 py-3"><span className="badge-category">{CATEGORY_LABELS[p.category]}</span></td>
                      <td className={`px-4 py-3 text-right font-bold ${p.isLowStock ? "text-amber-400" : "text-foreground"}`}>{p.quantity}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{formatCurrency(p.buyingPrice)}</td>
                      <td className="px-4 py-3 text-right text-primary font-semibold">{formatCurrency(p.sellingPrice)}</td>
                      <td className="px-4 py-3 text-right text-emerald-400">{formatCurrency(p.stockValue)}</td>
                      <td className="px-4 py-3 text-right text-brand-400">{formatCurrency(p.potentialProfit)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-border bg-secondary/50 font-bold">
                    <td colSpan={5} className="px-4 py-3 text-muted-foreground">TOTAL</td>
                    <td className="px-4 py-3 text-right text-emerald-400">{formatCurrency(inventoryData.reduce((s, p) => s + p.stockValue, 0))}</td>
                    <td className="px-4 py-3 text-right text-brand-400">{formatCurrency(inventoryData.reduce((s, p) => s + p.potentialProfit, 0))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Expiry */}
      {tab === "expiry" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{expiryData.length} products need attention</p>
            <Button variant="outline" onClick={exportExpiry} className="gap-2 text-sm">
              <Download className="w-4 h-4" />Export CSV
            </Button>
          </div>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Product</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Supplier</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Stock</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Expiry Date</th>
                    <th className="px-4 py-3 text-right text-muted-foreground font-semibold">Days Left</th>
                    <th className="px-4 py-3 text-left text-muted-foreground font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {expiryData.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">No expiry alerts</td></tr>
                  ) : (
                    expiryData.map(p => (
                      <tr key={p.id} className="hover:bg-secondary/30">
                        <td className="px-4 py-3">
                          <p className="font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.brand}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{p.supplierName || "—"}</td>
                        <td className="px-4 py-3 text-right font-bold">{p.quantity}</td>
                        <td className="px-4 py-3 text-xs">{p.expiryDate ? formatDate(p.expiryDate) : "—"}</td>
                        <td className={`px-4 py-3 text-right font-bold ${p.isExpired ? "text-red-400" : p.isNearExpiry ? "text-orange-400" : "text-amber-400"}`}>
                          {p.daysLeft !== null ? (p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d ago` : `${p.daysLeft}d`) : "—"}
                        </td>
                        <td className="px-4 py-3">
                          {p.isExpired ? <span className="badge-expired">Expired</span> : <span className="badge-expiring">Near Expiry</span>}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
