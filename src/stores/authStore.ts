import { create } from "zustand";
import type { Session, UserRole } from "@/types";
import { sessionStore, userStore, activityStore } from "@/lib/storage";
import { verifyPassword } from "@/lib/utils";

interface AuthState {
  session: Session | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  hasRole: (role: UserRole) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: sessionStore.get(),
  isAuthenticated: !!sessionStore.get(),

  login: (username: string, password: string) => {
    const user = userStore.getByUsername(username.toLowerCase().trim());
    if (!user) return { success: false, error: "Invalid username or password" };
    if (!user.active) return { success: false, error: "Account is deactivated" };
    if (!verifyPassword(password, user.passwordHash)) {
      return { success: false, error: "Invalid username or password" };
    }

    const session: Session = {
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      loginAt: new Date().toISOString(),
    };

    // Update last login
    userStore.save({ ...user, lastLogin: new Date().toISOString() });

    sessionStore.set(session);
    activityStore.log({
      type: "user_login",
      description: `${user.name} logged in`,
      userId: user.id,
      userName: user.name,
    });

    set({ session, isAuthenticated: true });
    return { success: true };
  },

  logout: () => {
    const { session } = get();
    if (session) {
      activityStore.log({
        type: "user_logout",
        description: `${session.name} logged out`,
        userId: session.userId,
        userName: session.name,
      });
    }
    sessionStore.clear();
    set({ session: null, isAuthenticated: false });
  },

  hasRole: (role: UserRole) => {
    const { session } = get();
    if (!session) return false;
    if (role === "admin") return session.role === "admin";
    return true; // cashier can access cashier-level routes
  },
}));
