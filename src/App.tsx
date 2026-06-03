import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { useEffect } from "react";
import { initializeStore } from "@/lib/storage";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import AppLayout from "@/components/layout/AppLayout";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import POSPage from "@/pages/POSPage";
import InventoryPage from "@/pages/InventoryPage";
import CustomersPage from "@/pages/CustomersPage";
import ReportsPage from "@/pages/ReportsPage";
import StaffPage from "@/pages/StaffPage";

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { isAuthenticated, hasRole } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && !hasRole("admin")) return <Navigate to="/pos" replace />;
  return <AppLayout>{children}</AppLayout>;
}

function App() {
  const { applyTheme, mode } = useThemeStore();

  useEffect(() => {
    initializeStore();
  }, []);

  // Re-evaluate auto theme every minute
  useEffect(() => {
    if (mode !== "auto") return;
    const interval = setInterval(() => applyTheme(), 60_000);
    return () => clearInterval(interval);
  }, [mode, applyTheme]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/dashboard" element={
          <ProtectedRoute><DashboardPage /></ProtectedRoute>
        } />
        <Route path="/pos" element={
          <ProtectedRoute><POSPage /></ProtectedRoute>
        } />
        <Route path="/inventory" element={
          <ProtectedRoute><InventoryPage /></ProtectedRoute>
        } />
        <Route path="/customers" element={
          <ProtectedRoute><CustomersPage /></ProtectedRoute>
        } />
        <Route path="/reports" element={
          <ProtectedRoute adminOnly><ReportsPage /></ProtectedRoute>
        } />
        <Route path="/staff" element={
          <ProtectedRoute adminOnly><StaffPage /></ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "hsl(222 40% 10%)",
            border: "1px solid hsl(222 30% 18%)",
            color: "hsl(210 40% 96%)",
          },
        }}
      />
    </BrowserRouter>
  );
}

export default App;
