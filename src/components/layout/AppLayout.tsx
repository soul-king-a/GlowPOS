import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { cn } from "@/lib/utils";
import {
  ShoppingBag, LayoutDashboard, Package, Users, BarChart3,
  UserCog, LogOut, ChevronLeft, ChevronRight, Menu, Bell, Shield
} from "lucide-react";
import { productStore } from "@/lib/storage";
import { isExpired, isNearExpiry, getDaysUntilExpiry } from "@/lib/utils";

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "POS / Checkout", path: "/pos", icon: ShoppingBag },
  { label: "Inventory", path: "/inventory", icon: Package },
  { label: "Customers", path: "/customers", icon: Users },
  { label: "Reports", path: "/reports", icon: BarChart3, adminOnly: true },
  { label: "Staff", path: "/staff", icon: UserCog, adminOnly: true },
];

interface Props {
  children: React.ReactNode;
}

export default function AppLayout({ children }: Props) {
  const { session, logout, hasRole } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const alertCount = (() => {
    const products = productStore.getActive();
    return products.filter(p =>
      p.quantity <= p.lowStockThreshold ||
      (p.expiryDate && (isExpired(p.expiryDate) || isNearExpiry(p.expiryDate, 14)))
    ).length;
  })();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const visibleNav = NAV_ITEMS.filter(item => !item.adminOnly || hasRole("admin"));

  const Sidebar = ({ mobile = false }) => (
    <aside className={cn(
      "flex flex-col bg-card border-r border-border transition-all duration-300",
      mobile ? "w-64 h-full" : collapsed ? "w-[72px]" : "w-60"
    )}>
      {/* Logo */}
      <div className={cn("flex items-center gap-3 p-4 border-b border-border", collapsed && !mobile && "justify-center px-0")}>
        <div className="w-9 h-9 shrink-0 brand-gradient rounded-lg flex items-center justify-center shadow-md shadow-brand-500/30">
          <ShoppingBag className="w-5 h-5 text-white" />
        </div>
        {(!collapsed || mobile) && (
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground truncate">GlowPOS</p>
            <p className="text-xs text-muted-foreground truncate">Cosmetics Retail</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleNav.map(item => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => mobile && setMobileOpen(false)}
              className={cn(
                "sidebar-link",
                active && "active",
                collapsed && !mobile && "justify-center px-0"
              )}
              title={collapsed && !mobile ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {(!collapsed || mobile) && <span className="text-sm font-medium truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className={cn("p-3 border-t border-border", collapsed && !mobile && "flex justify-center")}>
        {(!collapsed || mobile) ? (
          <div className="glass-card p-3 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 brand-gradient rounded-full flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-bold">
                  {session?.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">{session?.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Shield className="w-3 h-3 text-primary" />
                  <p className="text-xs text-primary capitalize">{session?.role}</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors text-sm"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col relative">
        <Sidebar />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[72px] w-6 h-6 bg-card border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground z-10 shadow-md"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </div>

      {/* Mobile overlay sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64 z-10 animate-slide-in">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-accent text-muted-foreground"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-foreground">
                {NAV_ITEMS.find(n => n.path === location.pathname)?.label || "GlowPOS"}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {alertCount > 0 && (
              <Link
                to="/inventory"
                className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                title={`${alertCount} alerts`}
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-4 h-4 bg-brand-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {alertCount > 9 ? "9+" : alertCount}
                </span>
              </Link>
            )}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary">
              <div className="w-6 h-6 brand-gradient rounded-full flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">{session?.name.charAt(0)}</span>
              </div>
              <span className="text-sm font-medium hidden sm:block">{session?.name}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
