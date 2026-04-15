import { useState, useCallback } from "react";
import { customerStore, activityStore } from "@/lib/storage";
import type { Customer } from "@/types";
import { generateId } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";

export function useCustomers() {
  const { session } = useAuthStore();
  const [refresh, setRefresh] = useState(0);
  const bump = () => setRefresh(r => r + 1);

  const getAll = useCallback(() =>
    customerStore.getAll().sort((a, b) => b.totalSpent - a.totalSpent),
    [refresh]
  );

  const getByPhone = useCallback((phone: string) => customerStore.getByPhone(phone), []);

  const addCustomer = useCallback((data: Omit<Customer, "id" | "loyaltyPoints" | "totalSpent" | "purchaseCount" | "createdAt" | "updatedAt">) => {
    const customer: Customer = {
      ...data,
      id: generateId(),
      loyaltyPoints: 0,
      totalSpent: 0,
      purchaseCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    customerStore.save(customer);
    activityStore.log({
      type: "customer_added",
      description: `Customer "${customer.name}" added`,
      userId: session!.userId,
      userName: session!.name,
      referenceId: customer.id,
    });
    toast.success("Customer added");
    bump();
    return customer;
  }, [session]);

  const updateCustomer = useCallback((customer: Customer) => {
    customerStore.save(customer);
    activityStore.log({
      type: "customer_updated",
      description: `Customer "${customer.name}" updated`,
      userId: session!.userId,
      userName: session!.name,
      referenceId: customer.id,
    });
    toast.success("Customer updated");
    bump();
  }, [session]);

  const deleteCustomer = useCallback((id: string) => {
    customerStore.delete(id);
    toast.success("Customer removed");
    bump();
  }, []);

  return { getAll, getByPhone, addCustomer, updateCustomer, deleteCustomer, refresh };
}
