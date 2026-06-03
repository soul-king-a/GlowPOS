import { create } from "zustand";

type ThemeMode = "light" | "dark" | "auto";

interface ThemeState {
  mode: ThemeMode;
  resolvedTheme: "light" | "dark";
  setMode: (mode: ThemeMode) => void;
  applyTheme: () => void;
}

function getAutoTheme(): "light" | "dark" {
  const hour = new Date().getHours();
  // Light mode: 7 AM – 7 PM (19:00)
  return hour >= 7 && hour < 19 ? "light" : "dark";
}

function resolveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "auto") return getAutoTheme();
  return mode;
}

function readStored(): ThemeMode {
  try {
    const v = localStorage.getItem("glowpos_theme_mode");
    if (v === "light" || v === "dark" || v === "auto") return v;
  } catch {}
  return "auto";
}

function applyClass(resolved: "light" | "dark") {
  const root = document.documentElement;
  if (resolved === "dark") {
    root.classList.add("dark");
    root.classList.remove("light");
  } else {
    root.classList.add("light");
    root.classList.remove("dark");
  }
}

const initialMode = readStored();
const initialResolved = resolveTheme(initialMode);
applyClass(initialResolved);

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: initialMode,
  resolvedTheme: initialResolved,

  setMode: (mode: ThemeMode) => {
    try { localStorage.setItem("glowpos_theme_mode", mode); } catch {}
    const resolved = resolveTheme(mode);
    applyClass(resolved);
    set({ mode, resolvedTheme: resolved });
  },

  applyTheme: () => {
    const { mode } = get();
    const resolved = resolveTheme(mode);
    applyClass(resolved);
    set({ resolvedTheme: resolved });
  },
}));
