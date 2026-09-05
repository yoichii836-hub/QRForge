import { create } from "zustand";

type Theme = "light" | "dark" | "system";

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  applyTheme: () => void;
}

function resolveSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: (localStorage.getItem("qrforge_theme") as Theme) || "system",

  setTheme: (theme) => {
    localStorage.setItem("qrforge_theme", theme);
    set({ theme });
    get().applyTheme();
  },

  applyTheme: () => {
    const { theme } = get();
    const resolved = theme === "system" ? resolveSystemTheme() : theme;
    document.documentElement.classList.toggle("dark", resolved === "dark");
  },
}));

if (typeof window !== "undefined") {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (useThemeStore.getState().theme === "system") useThemeStore.getState().applyTheme();
  });
}
