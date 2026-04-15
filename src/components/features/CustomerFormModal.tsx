import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Customer } from "@/types";
import { useCustomers } from "@/hooks/useCustomers";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  name: z.string().min(2, "Name required"),
  phone: z.string().min(8, "Valid phone required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  customer: Customer | null;
  onClose: () => void;
}

export default function CustomerFormModal({ customer, onClose }: Props) {
  const { addCustomer, updateCustomer } = useCustomers();
  const isEdit = !!customer;

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: customer ? {
      name: customer.name,
      phone: customer.phone,
      email: customer.email || "",
      notes: customer.notes || "",
    } : {},
  });

  const onSubmit = (data: FormData) => {
    if (isEdit && customer) {
      updateCustomer({ ...customer, ...data, email: data.email || undefined, notes: data.notes || undefined });
    } else {
      addCustomer({ name: data.name, phone: data.phone, email: data.email || undefined, notes: data.notes || undefined });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-bold">{isEdit ? "Edit Customer" : "Add Customer"}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm">Full Name *</Label>
            <Input {...register("name")} placeholder="e.g. Amina Bello" className="bg-secondary" />
            {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm">Phone Number *</Label>
            <Input {...register("phone")} placeholder="+237 6XX XXX XXX" className="bg-secondary" />
            {errors.phone && <p className="text-destructive text-xs">{errors.phone.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm">Email (optional)</Label>
            <Input {...register("email")} type="email" placeholder="customer@email.cm" className="bg-secondary" />
            {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm">Notes</Label>
            <textarea {...register("notes")} placeholder="Any notes about this customer..." rows={2}
              className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1 brand-gradient text-white">{isEdit ? "Save" : "Add Customer"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
