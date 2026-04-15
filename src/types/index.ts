// ─── User & Auth ────────────────────────────────────────────────────────────

export type UserRole = "admin" | "cashier";

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  phone?: string;
  email?: string;
  active: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface Session {
  userId: string;
  username: string;
  name: string;
  role: UserRole;
  loginAt: string;
}

// ─── Product & Inventory ─────────────────────────────────────────────────────

export type ProductCategory = "makeup" | "skincare" | "perfume" | "hair" | "nails" | "tools";

export interface Supplier {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  buyingPrice: number;
  sellingPrice: number;
  quantity: number;
  lowStockThreshold: number;
  expiryDate?: string;
  barcode?: string;
  supplierId?: string;
  supplierName?: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Customer ────────────────────────────────────────────────────────────────

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  loyaltyPoints: number;
  totalSpent: number;
  purchaseCount: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Sales / Transactions ────────────────────────────────────────────────────

export type PaymentMethod = "cash" | "mtn_momo" | "orange_money";

export interface CartItem {
  productId: string;
  productName: string;
  brand: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  buyingPrice: number;
  subtotal: number;
}

export interface SaleItem {
  productId: string;
  productName: string;
  brand: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  buyingPrice: number;
  subtotal: number;
  profit: number;
}

export interface Sale {
  id: string;
  receiptNumber: string;
  items: SaleItem[];
  subtotal: number;
  total: number;
  amountPaid: number;
  change: number;
  paymentMethod: PaymentMethod;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  loyaltyPointsEarned: number;
  cashierId: string;
  cashierName: string;
  notes?: string;
  createdAt: string;
}

// ─── Activity Log ─────────────────────────────────────────────────────────────

export type ActivityType =
  | "sale_created"
  | "product_added"
  | "product_updated"
  | "product_deleted"
  | "customer_added"
  | "customer_updated"
  | "stock_adjusted"
  | "user_login"
  | "user_logout"
  | "user_added"
  | "user_updated";

export interface ActivityLog {
  id: string;
  type: ActivityType;
  description: string;
  userId: string;
  userName: string;
  referenceId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

// ─── Reports ──────────────────────────────────────────────────────────────────

export interface DailySalesReport {
  date: string;
  totalSales: number;
  totalRevenue: number;
  totalProfit: number;
  totalCost: number;
  paymentBreakdown: Record<PaymentMethod, number>;
  topProducts: { name: string; quantity: number; revenue: number }[];
}

export interface SalesReportFilter {
  from: string;
  to: string;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export interface DashboardStats {
  todaySales: number;
  todayRevenue: number;
  todayProfit: number;
  totalProducts: number;
  lowStockCount: number;
  expiredCount: number;
  nearExpiryCount: number;
  totalCustomers: number;
}
