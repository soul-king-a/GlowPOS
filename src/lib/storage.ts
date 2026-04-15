/**
 * Offline-first data layer using localStorage.
 * Designed for eventual consistency sync with a cloud backend.
 * Each entity type has its own namespace key.
 */

import type {
  User,
  Product,
  Customer,
  Sale,
  ActivityLog,
  Supplier,
} from "@/types";
import { generateId, hashPassword, generateReceiptNumber } from "@/lib/utils";

const KEYS = {
  USERS: "glowpos_users",
  PRODUCTS: "glowpos_products",
  CUSTOMERS: "glowpos_customers",
  SALES: "glowpos_sales",
  ACTIVITY_LOG: "glowpos_activity",
  SUPPLIERS: "glowpos_suppliers",
  SESSION: "glowpos_session",
  INITIALIZED: "glowpos_initialized",
};

// ─── Generic helpers ──────────────────────────────────────────────────────────

function getAll<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function setAll<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Seed data ────────────────────────────────────────────────────────────────

export function initializeStore(): void {
  if (localStorage.getItem(KEYS.INITIALIZED)) return;

  // Seed users
  const adminHash = hashPassword("admin123");
  const cashierHash = hashPassword("cashier123");
  const users: User[] = [
    {
      id: generateId(),
      username: "admin",
      passwordHash: adminHash,
      name: "Admin Manager",
      role: "admin",
      phone: "+237 600 000 001",
      email: "admin@glowshop.cm",
      active: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      username: "cashier1",
      passwordHash: cashierHash,
      name: "Marie Ngo",
      role: "cashier",
      phone: "+237 600 000 002",
      active: true,
      createdAt: new Date().toISOString(),
    },
  ];
  setAll(KEYS.USERS, users);

  // Seed suppliers
  const suppliers: Supplier[] = [
    { id: "sup-1", name: "Cameroon Beauty Distributors", phone: "+237 233 201 000", email: "info@cbd.cm", address: "Douala, Cameroon" },
    { id: "sup-2", name: "Paris Cosmetics Import", phone: "+237 233 202 000", email: "sales@pariscosm.cm", address: "Yaoundé, Cameroon" },
    { id: "sup-3", name: "AfroGlow Wholesale", phone: "+237 233 203 000", email: "wholesale@afroglow.cm", address: "Bafoussam, Cameroon" },
  ];
  setAll(KEYS.SUPPLIERS, suppliers);

  // Seed products
  const now = new Date().toISOString();
  const future = (months: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toISOString().split("T")[0];
  };
  const past = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split("T")[0];
  };

  const products: Product[] = [
    {
      id: "prod-1", name: "MAC Ruby Woo Lipstick", brand: "MAC", category: "makeup",
      buyingPrice: 8500, sellingPrice: 14000, quantity: 24, lowStockThreshold: 5,
      expiryDate: future(18), barcode: "041554489477", supplierId: "sup-1", supplierName: "Cameroon Beauty Distributors",
      description: "Iconic matte red lipstick", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-2", name: "Neutrogena Hydro Boost Face Gel", brand: "Neutrogena", category: "skincare",
      buyingPrice: 6000, sellingPrice: 10500, quantity: 18, lowStockThreshold: 5,
      expiryDate: future(12), barcode: "070501101413", supplierId: "sup-2", supplierName: "Paris Cosmetics Import",
      description: "Water-gel moisturizer with hyaluronic acid", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-3", name: "L'Oréal Elvive Shampoo", brand: "L'Oréal", category: "hair",
      buyingPrice: 2500, sellingPrice: 4500, quantity: 3, lowStockThreshold: 5,
      expiryDate: future(24), barcode: "3600523612741", supplierId: "sup-1", supplierName: "Cameroon Beauty Distributors",
      description: "Extraordinary Oil nourishing shampoo", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-4", name: "Chanel No.5 Eau de Parfum", brand: "Chanel", category: "perfume",
      buyingPrice: 45000, sellingPrice: 75000, quantity: 8, lowStockThreshold: 3,
      expiryDate: future(36), barcode: "3145891164901", supplierId: "sup-2", supplierName: "Paris Cosmetics Import",
      description: "Classic floral-aldehyde fragrance 100ml", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-5", name: "OPI Nail Lacquer - Lincoln Park", brand: "OPI", category: "nails",
      buyingPrice: 3500, sellingPrice: 6500, quantity: 15, lowStockThreshold: 5,
      expiryDate: future(30), barcode: "109990008520", supplierId: "sup-3", supplierName: "AfroGlow Wholesale",
      description: "Long-wear nail lacquer 15ml", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-6", name: "Maybelline Fit Me Foundation", brand: "Maybelline", category: "makeup",
      buyingPrice: 4200, sellingPrice: 7500, quantity: 22, lowStockThreshold: 5,
      expiryDate: future(14), barcode: "041554439830", supplierId: "sup-1", supplierName: "Cameroon Beauty Distributors",
      description: "Matte + Poreless foundation SPF 22", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-7", name: "The Ordinary Niacinamide 10%", brand: "The Ordinary", category: "skincare",
      buyingPrice: 3800, sellingPrice: 7000, quantity: 2, lowStockThreshold: 5,
      expiryDate: future(8), barcode: "769915193006", supplierId: "sup-2", supplierName: "Paris Cosmetics Import",
      description: "Niacinamide 10% + Zinc 1% serum", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-8", name: "Dove Deep Moisture Body Lotion", brand: "Dove", category: "skincare",
      buyingPrice: 1800, sellingPrice: 3200, quantity: 30, lowStockThreshold: 10,
      expiryDate: future(20), barcode: "011111012985", supplierId: "sup-3", supplierName: "AfroGlow Wholesale",
      description: "48-hour moisture body lotion 400ml", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-9", name: "Dyson Airwrap Styler Brush", brand: "Dyson", category: "tools",
      buyingPrice: 180000, sellingPrice: 250000, quantity: 4, lowStockThreshold: 2,
      expiryDate: undefined, barcode: "885609017073", supplierId: "sup-2", supplierName: "Paris Cosmetics Import",
      description: "Multi-styler and dryer tool set", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-10", name: "CeraVe Moisturizing Cream", brand: "CeraVe", category: "skincare",
      buyingPrice: 5500, sellingPrice: 9500, quantity: 14, lowStockThreshold: 5,
      expiryDate: future(16), barcode: "301871162095", supplierId: "sup-1", supplierName: "Cameroon Beauty Distributors",
      description: "Daily moisturizing cream with ceramides", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-11", name: "Urban Decay Naked Palette", brand: "Urban Decay", category: "makeup",
      buyingPrice: 22000, sellingPrice: 38000, quantity: 6, lowStockThreshold: 3,
      expiryDate: future(24), barcode: "604214455282", supplierId: "sup-2", supplierName: "Paris Cosmetics Import",
      description: "Neutral eyeshadow palette 12 shades", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-12", name: "Garnier Micellar Water", brand: "Garnier", category: "skincare",
      buyingPrice: 1500, sellingPrice: 2800, quantity: 25, lowStockThreshold: 8,
      expiryDate: future(22), barcode: "3600542028547", supplierId: "sup-1", supplierName: "Cameroon Beauty Distributors",
      description: "All-in-1 gentle cleansing water 400ml", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-13", name: "Dior Miss Dior EDP", brand: "Dior", category: "perfume",
      buyingPrice: 55000, sellingPrice: 90000, quantity: 1, lowStockThreshold: 2,
      expiryDate: future(48), barcode: "3348901226479", supplierId: "sup-2", supplierName: "Paris Cosmetics Import",
      description: "Floral feminine fragrance 50ml", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-14", name: "Pantene Pro-V Conditioner", brand: "Pantene", category: "hair",
      buyingPrice: 1800, sellingPrice: 3500, quantity: 0, lowStockThreshold: 5,
      expiryDate: past(5), barcode: "037000960409", supplierId: "sup-3", supplierName: "AfroGlow Wholesale",
      description: "Smooth and Sleek conditioner 400ml", active: true, createdAt: now, updatedAt: now,
    },
    {
      id: "prod-15", name: "Charlotte Tilbury Pillow Talk Lip", brand: "Charlotte Tilbury", category: "makeup",
      buyingPrice: 12000, sellingPrice: 20000, quantity: 11, lowStockThreshold: 4,
      expiryDate: future(15), barcode: "5060542861350", supplierId: "sup-2", supplierName: "Paris Cosmetics Import",
      description: "Matte Revolution lipstick in Pillow Talk", active: true, createdAt: now, updatedAt: now,
    },
  ];
  setAll(KEYS.PRODUCTS, products);

  // Seed customers
  const customers: Customer[] = [
    { id: "cust-1", name: "Amina Bello", phone: "+237 677 100 001", loyaltyPoints: 240, totalSpent: 120000, purchaseCount: 8, createdAt: now, updatedAt: now },
    { id: "cust-2", name: "Sophie Mbarga", phone: "+237 677 100 002", email: "sophie@email.cm", loyaltyPoints: 85, totalSpent: 42500, purchaseCount: 3, createdAt: now, updatedAt: now },
    { id: "cust-3", name: "Grace Fomban", phone: "+237 677 100 003", loyaltyPoints: 510, totalSpent: 255000, purchaseCount: 14, createdAt: now, updatedAt: now },
    { id: "cust-4", name: "Nadia Fouda", phone: "+237 677 100 004", loyaltyPoints: 60, totalSpent: 30000, purchaseCount: 2, createdAt: now, updatedAt: now },
  ];
  setAll(KEYS.CUSTOMERS, customers);

  // Seed some past sales
  const cashierId = users[1].id;
  const pastSales: Sale[] = [
    {
      id: generateId(),
      receiptNumber: generateReceiptNumber(),
      items: [
        { productId: "prod-1", productName: "MAC Ruby Woo Lipstick", brand: "MAC", category: "makeup", quantity: 2, unitPrice: 14000, buyingPrice: 8500, subtotal: 28000, profit: 11000 },
        { productId: "prod-6", productName: "Maybelline Fit Me Foundation", brand: "Maybelline", category: "makeup", quantity: 1, unitPrice: 7500, buyingPrice: 4200, subtotal: 7500, profit: 3300 },
      ],
      subtotal: 35500, total: 35500, amountPaid: 40000, change: 4500,
      paymentMethod: "cash", customerId: "cust-1", customerName: "Amina Bello", customerPhone: "+237 677 100 001",
      loyaltyPointsEarned: 71, cashierId, cashierName: "Marie Ngo",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: generateId(),
      receiptNumber: generateReceiptNumber(),
      items: [
        { productId: "prod-4", productName: "Chanel No.5 EDP", brand: "Chanel", category: "perfume", quantity: 1, unitPrice: 75000, buyingPrice: 45000, subtotal: 75000, profit: 30000 },
      ],
      subtotal: 75000, total: 75000, amountPaid: 75000, change: 0,
      paymentMethod: "mtn_momo", customerId: "cust-3", customerName: "Grace Fomban",
      loyaltyPointsEarned: 150, cashierId, cashierName: "Marie Ngo",
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: generateId(),
      receiptNumber: generateReceiptNumber(),
      items: [
        { productId: "prod-8", productName: "Dove Deep Moisture Body Lotion", brand: "Dove", category: "skincare", quantity: 3, unitPrice: 3200, buyingPrice: 1800, subtotal: 9600, profit: 4200 },
        { productId: "prod-12", productName: "Garnier Micellar Water", brand: "Garnier", category: "skincare", quantity: 2, unitPrice: 2800, buyingPrice: 1500, subtotal: 5600, profit: 2600 },
      ],
      subtotal: 15200, total: 15200, amountPaid: 15200, change: 0,
      paymentMethod: "orange_money",
      loyaltyPointsEarned: 0, cashierId, cashierName: "Marie Ngo",
      createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    },
  ];
  setAll(KEYS.SALES, pastSales);

  // Activity log
  const logs: ActivityLog[] = [
    { id: generateId(), type: "user_login", description: "Admin logged in", userId: users[0].id, userName: "Admin Manager", createdAt: new Date().toISOString() },
  ];
  setAll(KEYS.ACTIVITY_LOG, logs);

  localStorage.setItem(KEYS.INITIALIZED, "true");
}

// ─── Users ────────────────────────────────────────────────────────────────────

export const userStore = {
  getAll: (): User[] => getAll<User>(KEYS.USERS),
  getById: (id: string): User | undefined => getAll<User>(KEYS.USERS).find(u => u.id === id),
  getByUsername: (username: string): User | undefined => getAll<User>(KEYS.USERS).find(u => u.username === username),
  save: (user: User): void => {
    const users = getAll<User>(KEYS.USERS).filter(u => u.id !== user.id);
    setAll(KEYS.USERS, [...users, user]);
  },
  delete: (id: string): void => {
    const users = getAll<User>(KEYS.USERS).filter(u => u.id !== id);
    setAll(KEYS.USERS, users);
  },
};

// ─── Products ─────────────────────────────────────────────────────────────────

export const productStore = {
  getAll: (): Product[] => getAll<Product>(KEYS.PRODUCTS),
  getActive: (): Product[] => getAll<Product>(KEYS.PRODUCTS).filter(p => p.active),
  getById: (id: string): Product | undefined => getAll<Product>(KEYS.PRODUCTS).find(p => p.id === id),
  getByBarcode: (barcode: string): Product | undefined => getAll<Product>(KEYS.PRODUCTS).find(p => p.barcode === barcode),
  save: (product: Product): void => {
    const products = getAll<Product>(KEYS.PRODUCTS).filter(p => p.id !== product.id);
    setAll(KEYS.PRODUCTS, [...products, { ...product, updatedAt: new Date().toISOString() }]);
  },
  delete: (id: string): void => {
    const products = getAll<Product>(KEYS.PRODUCTS).map(p => p.id === id ? { ...p, active: false, updatedAt: new Date().toISOString() } : p);
    setAll(KEYS.PRODUCTS, products);
  },
  adjustStock: (id: string, delta: number): void => {
    const products = getAll<Product>(KEYS.PRODUCTS).map(p =>
      p.id === id ? { ...p, quantity: Math.max(0, p.quantity + delta), updatedAt: new Date().toISOString() } : p
    );
    setAll(KEYS.PRODUCTS, products);
  },
};

// ─── Customers ────────────────────────────────────────────────────────────────

export const customerStore = {
  getAll: (): Customer[] => getAll<Customer>(KEYS.CUSTOMERS),
  getById: (id: string): Customer | undefined => getAll<Customer>(KEYS.CUSTOMERS).find(c => c.id === id),
  getByPhone: (phone: string): Customer | undefined => getAll<Customer>(KEYS.CUSTOMERS).find(c => c.phone === phone),
  save: (customer: Customer): void => {
    const customers = getAll<Customer>(KEYS.CUSTOMERS).filter(c => c.id !== customer.id);
    setAll(KEYS.CUSTOMERS, [...customers, { ...customer, updatedAt: new Date().toISOString() }]);
  },
  delete: (id: string): void => {
    const customers = getAll<Customer>(KEYS.CUSTOMERS).filter(c => c.id !== id);
    setAll(KEYS.CUSTOMERS, customers);
  },
  addLoyaltyPoints: (id: string, points: number, spent: number): void => {
    const customers = getAll<Customer>(KEYS.CUSTOMERS).map(c =>
      c.id === id ? {
        ...c,
        loyaltyPoints: c.loyaltyPoints + points,
        totalSpent: c.totalSpent + spent,
        purchaseCount: c.purchaseCount + 1,
        updatedAt: new Date().toISOString()
      } : c
    );
    setAll(KEYS.CUSTOMERS, customers);
  },
};

// ─── Sales ────────────────────────────────────────────────────────────────────

export const saleStore = {
  getAll: (): Sale[] => getAll<Sale>(KEYS.SALES),
  getById: (id: string): Sale | undefined => getAll<Sale>(KEYS.SALES).find(s => s.id === id),
  getByReceiptNumber: (receiptNumber: string): Sale | undefined => getAll<Sale>(KEYS.SALES).find(s => s.receiptNumber === receiptNumber),
  save: (sale: Sale): void => {
    const sales = getAll<Sale>(KEYS.SALES).filter(s => s.id !== sale.id);
    setAll(KEYS.SALES, [...sales, sale]);
  },
  getByDateRange: (from: string, to: string): Sale[] => {
    return getAll<Sale>(KEYS.SALES).filter(s => {
      const d = s.createdAt.split("T")[0];
      return d >= from && d <= to;
    });
  },
  getToday: (): Sale[] => {
    const today = new Date().toISOString().split("T")[0];
    return getAll<Sale>(KEYS.SALES).filter(s => s.createdAt.startsWith(today));
  },
};

// ─── Activity Log ─────────────────────────────────────────────────────────────

export const activityStore = {
  getAll: (): ActivityLog[] => getAll<ActivityLog>(KEYS.ACTIVITY_LOG).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  log: (log: Omit<ActivityLog, "id" | "createdAt">): void => {
    const logs = getAll<ActivityLog>(KEYS.ACTIVITY_LOG);
    const newLog: ActivityLog = { ...log, id: generateId(), createdAt: new Date().toISOString() };
    // Keep last 500 logs
    setAll(KEYS.ACTIVITY_LOG, [newLog, ...logs].slice(0, 500));
  },
};

// ─── Suppliers ────────────────────────────────────────────────────────────────

export const supplierStore = {
  getAll: (): Supplier[] => getAll<Supplier>(KEYS.SUPPLIERS),
  getById: (id: string): Supplier | undefined => getAll<Supplier>(KEYS.SUPPLIERS).find(s => s.id === id),
  save: (supplier: Supplier): void => {
    const suppliers = getAll<Supplier>(KEYS.SUPPLIERS).filter(s => s.id !== supplier.id);
    setAll(KEYS.SUPPLIERS, [...suppliers, supplier]);
  },
};

// ─── Session ──────────────────────────────────────────────────────────────────

export const sessionStore = {
  get: () => {
    try {
      const raw = localStorage.getItem(KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  set: (session: object) => localStorage.setItem(KEYS.SESSION, JSON.stringify(session)),
  clear: () => localStorage.removeItem(KEYS.SESSION),
};
