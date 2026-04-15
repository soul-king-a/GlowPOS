import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ProductCategory, PaymentMethod } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "XAF"): string {
  if (currency === "XAF") {
    return `${amount.toLocaleString("fr-CM")} FCFA`;
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateInput(dateStr: string): string {
  return new Date(dateStr).toISOString().split("T")[0];
}

export function getDaysUntilExpiry(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diff = expiry.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function isExpired(expiryDate?: string): boolean {
  if (!expiryDate) return false;
  return getDaysUntilExpiry(expiryDate) < 0;
}

export function isNearExpiry(expiryDate?: string, days = 30): boolean {
  if (!expiryDate) return false;
  const d = getDaysUntilExpiry(expiryDate);
  return d >= 0 && d <= days;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function generateReceiptNumber(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `RCP-${date}-${rand}`;
}

export function hashPassword(password: string): string {
  // Simple hash for demo — in production use bcrypt via backend
  let hash = 0;
  const str = password + "glow_salt_2024";
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `hashed_${Math.abs(hash).toString(16)}`;
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  makeup: "Makeup",
  skincare: "Skincare",
  perfume: "Perfume",
  hair: "Hair Products",
  nails: "Nail Care",
  tools: "Tools & Accessories",
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  mtn_momo: "MTN MoMo",
  orange_money: "Orange Money",
};

export function getLoyaltyPoints(total: number): number {
  // 1 point per 500 FCFA spent
  return Math.floor(total / 500);
}

export function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

export function startOfWeekISO(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split("T")[0];
}

export function startOfMonthISO(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
}

export function truncate(str: string, maxLength: number): string {
  return str.length > maxLength ? str.slice(0, maxLength) + "…" : str;
}
