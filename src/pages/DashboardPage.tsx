import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { saleStore, productStore, customerStore } from "@/lib/storage";
import { formatCurrency, isExpired, isNearExpiry, formatDateTime, CATEGORY_LABELS, PAYMENT_LABELS } from "@/lib/utils";
import { TrendingUp, Package, Users, AlertTriangle, ShoppingCart, DollarSign, Percent, Clock, Sun, Moon, SunMoon } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { groupSalesByDate, computeSalesSummary } from "@/lib/reports";
import { useThemeStore } from "@/stores/themeStore";

type ThemeMode = "light" | "dark" | "auto";

const THEME_OPTIONS: { mode: ThemeMode; label: string; Icon: React.ElementType }[] = [
  { mode: "light", label: "Light", Icon: Sun },
  { mode: "auto", label: "Auto", Icon: SunMoon },
  { mode: "dark", label: "Dark", Icon: Moon },
];

export default function DashboardPage() {
  const [period, setPeriod] = useState<"today" | "week" | "month">("today");
  const { mode, resolvedTheme, setMode } = useThemeStore();

  const { sales, products, customers, summary, chartData } = useMemo(() => {
    const now = new Date();
    let from: string;
    if (period === "today") {
      from = now.toISOString().split("T")[0];
    } else if (period === "week") {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      from = d.toISOString().split("T")[0];
    } else {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      from = d.toISOString().split("T")[0];
    }
    const to = now.toISOString().split("T")[0];
    const sales = saleStore.getByDateRange(from, to);
    const products = productStore.getActive();
    const customers = customerStore.getAll();
    const summary = computeSalesSummary(sales);
    const chartData = groupSalesByDate(sales);
    return { sales, products, customers, summary, chartData };
  }, [period]);

  const lowStockProducts = products.filter(p => p.quantity <= p.lowStockThreshold);
  const expiredProducts = products.filter(p => p.expiryDate && isExpired(p.expiryDate));
  const nearExpiryProducts = products.filter(p => p.expiryDate && isNearExpiry(p.expiryDate, 14));
  const recentSales = saleStore.getAll().slice(0, 5);

  const stats = [
    {
      label: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      icon: DollarSign,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Gross Profit",
      value: formatCurrency(summary.totalProfit),
      icon: TrendingUp,
      color: "text-brand-400",
      bg: "bg-brand-500/10 border-brand-500/20",
    },
    {
      label: "Transactions",
      value: summary.totalSales.toString(),
      icon: ShoppingCart,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
    },
    {
      label: "Profit Margin",
      value: summary.totalRevenue > 0 ? `${Math.round((summary.totalProfit / summary.totalRevenue) * 100)}%` : "—",
      icon: Percent,
      color: "text-violet-400",
      bg: "bg-violet-500/10 border-violet-500/20",
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Overview of your store performance</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Theme toggle */}
          <div className="flex items-center gap-0.5 bg-secondary rounded-lg p-1" title="Toggle theme">
            {THEME_OPTIONS.map(({ mode: m, label, Icon }) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                title={label}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                  mode === m
                    ? "bg-card text-foreground shadow-sm border border-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
          {/* Period filter */}
          <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
            {(["today", "week", "month"] as const).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${period === p ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                {p === "today" ? "Today" : p === "week" ? "7 Days" : "30 Days"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => (
          <div key={stat.label} className={`glass-card p-5 border ${stat.bg}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{stat.label}</p>
                <p className={`text-xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
              </div>
              <div className={`w-9 h-9 rounded-lg ${stat.bg} border flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales chart */}
        <div className="lg:col-span-2 glass-card p-5">
          <h2 className="text-base font-semibold mb-4">Sales Trend</h2>
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barSize={20}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={resolvedTheme === "dark" ? "hsl(222 30% 18%)" : "hsl(220 14% 88%)"}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: resolvedTheme === "dark" ? "hsl(215 20% 55%)" : "hsl(220 10% 46%)" }}
                  tickFormatter={d => d.slice(5)}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: resolvedTheme === "dark" ? "hsl(215 20% 55%)" : "hsl(220 10% 46%)" }}
                />
                <Tooltip
                  contentStyle={{
                    background: resolvedTheme === "dark" ? "hsl(222 40% 10%)" : "hsl(0 0% 100%)",
                    border: `1px solid ${resolvedTheme === "dark" ? "hsl(222 30% 18%)" : "hsl(220 14% 86%)"}`,
                    borderRadius: 8,
                  }}
                  labelStyle={{ color: resolvedTheme === "dark" ? "hsl(210 40% 96%)" : "hsl(222 40% 12%)", fontSize: 12 }}
                  formatter={(value: number, name: string) => [
                    formatCurrency(value),
                    name === "revenue" ? "Revenue" : "Profit"
                  ]}
                />
                <Bar dataKey="revenue" fill="hsl(345 87% 60%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="hsl(345 87% 60% / 0.35)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              Not enough data for chart — process some sales first
            </div>
          )}
        </div>

        {/* Alerts */}
        <div className="glass-card p-5 space-y-3">
          <h2 className="text-base font-semibold">Alerts</h2>
          <div className="space-y-2">
            <Link to="/inventory" className="flex items-center gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <Package className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-400">{lowStockProducts.length} Low Stock</p>
                <p className="text-xs text-muted-foreground">Need restocking</p>
              </div>
            </Link>
            {expiredProducts.length > 0 && (
              <Link to="/inventory" className="flex items-center gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 hover:border-red-500/40 transition-colors">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-400">{expiredProducts.length} Expired</p>
                  <p className="text-xs text-muted-foreground">Remove from shelf</p>
                </div>
              </Link>
            )}
            {nearExpiryProducts.length > 0 && (
              <Link to="/inventory" className="flex items-center gap-3 p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 hover:border-orange-500/40 transition-colors">
                <Clock className="w-4 h-4 text-orange-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-orange-400">{nearExpiryProducts.length} Expiring Soon</p>
                  <p className="text-xs text-muted-foreground">Within 14 days</p>
                </div>
              </Link>
            )}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <Users className="w-4 h-4 text-blue-400 shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-400">{customers.length} Customers</p>
                <p className="text-xs text-muted-foreground">Total registered</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent sales */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">Recent Transactions</h2>
          <Link to="/reports" className="text-xs text-primary hover:underline">View all</Link>
        </div>
        {recentSales.length === 0 ? (
          <p className="text-muted-foreground text-sm py-8 text-center">No transactions yet</p>
        ) : (
          <div className="space-y-2">
            {recentSales.map(sale => (
              <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center shrink-0">
                    <ShoppingCart className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{sale.receiptNumber}</p>
                    <p className="text-xs text-muted-foreground">{sale.customerName || "Walk-in"} · {sale.items.length} items</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-emerald-400">{formatCurrency(sale.total)}</p>
                  <p className="text-xs text-muted-foreground">{PAYMENT_LABELS[sale.paymentMethod]}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
