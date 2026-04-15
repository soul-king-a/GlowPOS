import { useState, useMemo } from "react";
import { userStore, activityStore } from "@/lib/storage";
import type { User } from "@/types";
import { formatDateTime, hashPassword } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { generateId } from "@/lib/utils";
import { Plus, Edit2, Trash2, Shield, X, Activity, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";

const schema = z.object({
  username: z.string().min(3, "Min 3 characters"),
  name: z.string().min(2, "Required"),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  role: z.enum(["admin", "cashier"]),
  password: z.string().min(6, "Min 6 characters").optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export default function StaffPage() {
  const { session } = useAuthStore();
  const [users, setUsers] = useState<User[]>(() => userStore.getAll());
  const [editUser, setEditUser] = useState<User | null | "new">(null);
  const [showLogs, setShowLogs] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const logs = useMemo(() => activityStore.getAll().slice(0, 50), [showLogs, refresh]);

  const isEdit = editUser !== null && editUser !== "new";

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: isEdit ? {
      username: editUser.username,
      name: editUser.name,
      phone: editUser.phone || "",
      email: editUser.email || "",
      role: editUser.role,
      password: "",
    } : { role: "cashier", username: "", name: "", phone: "", email: "", password: "" },
  });

  const onSubmit = (data: FormData) => {
    if (isEdit) {
      const updated: User = {
        ...editUser,
        ...data,
        email: data.email || undefined,
        phone: data.phone || undefined,
        passwordHash: data.password ? hashPassword(data.password) : editUser.passwordHash,
      };
      userStore.save(updated);
      activityStore.log({ type: "user_updated", description: `User "${updated.name}" updated`, userId: session!.userId, userName: session!.name });
      toast.success("Staff updated");
    } else {
      if (!data.password) { toast.error("Password required for new users"); return; }
      const user: User = {
        id: generateId(),
        username: data.username.toLowerCase(),
        name: data.name,
        phone: data.phone || undefined,
        email: data.email || undefined,
        role: data.role,
        passwordHash: hashPassword(data.password),
        active: true,
        createdAt: new Date().toISOString(),
      };
      userStore.save(user);
      activityStore.log({ type: "user_added", description: `New user "${user.name}" added`, userId: session!.userId, userName: session!.name });
      toast.success("Staff member added");
    }
    setUsers(userStore.getAll());
    setEditUser(null);
    reset();
    setRefresh(r => r + 1);
  };

  const toggleActive = (user: User) => {
    userStore.save({ ...user, active: !user.active });
    setUsers(userStore.getAll());
    toast.success(user.active ? "Account deactivated" : "Account activated");
  };

  return (
    <div className="p-4 lg:p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Staff Management</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{users.length} team members</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowLogs(!showLogs)} className="gap-2">
            <Activity className="w-4 h-4" />Activity Log
          </Button>
          <Button onClick={() => setEditUser("new")} className="brand-gradient text-white gap-2 shadow-lg shadow-brand-500/20">
            <Plus className="w-4 h-4" />Add Staff
          </Button>
        </div>
      </div>

      {/* Staff cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {users.map(u => (
          <div key={u.id} className={`glass-card p-5 space-y-4 ${!u.active ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${u.role === "admin" ? "bg-brand-500" : "bg-blue-500"}`}>
                  <span className="text-white font-bold text-sm">{u.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-muted-foreground">@{u.username}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setEditUser(u)} className="w-7 h-7 rounded flex items-center justify-center hover:bg-accent text-muted-foreground hover:text-foreground">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                {u.id !== session?.userId && (
                  <button onClick={() => toggleActive(u)} className="w-7 h-7 rounded flex items-center justify-center hover:bg-amber-500/10 text-muted-foreground hover:text-amber-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium ${u.role === "admin" ? "bg-brand-500/20 border-brand-500/30 text-brand-400" : "bg-blue-500/20 border-blue-500/30 text-blue-400"}`}>
                <Shield className="w-3 h-3" />
                {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${u.active ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"}`}>
                {u.active ? "Active" : "Inactive"}
              </span>
            </div>
            {u.phone && <p className="text-xs text-muted-foreground">{u.phone}</p>}
            {u.lastLogin && <p className="text-xs text-muted-foreground">Last login: {formatDateTime(u.lastLogin)}</p>}
          </div>
        ))}
      </div>

      {/* Activity log */}
      {showLogs && (
        <div className="glass-card p-5">
          <h2 className="text-base font-semibold mb-4">Activity Log</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {logs.map(log => (
              <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Activity className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{log.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{log.userName} · {formatDateTime(log.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form modal */}
      {editUser !== null && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-base font-bold">{isEdit ? "Edit Staff Member" : "Add Staff Member"}</h2>
              <button onClick={() => setEditUser(null)} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center text-muted-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm">Full Name *</Label>
                  <Input {...register("name")} placeholder="Full name" className="bg-secondary" />
                  {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Username *</Label>
                  <Input {...register("username")} placeholder="username" className="bg-secondary" />
                  {errors.username && <p className="text-destructive text-xs">{errors.username.message}</p>}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Role *</Label>
                <select {...register("role")} className="w-full h-10 px-3 rounded-lg bg-secondary border border-border text-foreground text-sm">
                  <option value="cashier">Cashier</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Phone</Label>
                <Input {...register("phone")} placeholder="+237 6XX XXX XXX" className="bg-secondary" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">{isEdit ? "New Password (leave blank to keep)" : "Password *"}</Label>
                <Input {...register("password")} type="password" placeholder="Min 6 characters" className="bg-secondary" />
                {errors.password && <p className="text-destructive text-xs">{errors.password.message}</p>}
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setEditUser(null)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1 brand-gradient text-white">{isEdit ? "Save" : "Add Staff"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
