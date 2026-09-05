import { create } from "zustand";
import { api, setAccessToken } from "@/lib/apiClient";
import { User } from "@/types";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isInitialized: false,

  setUser: (user) => set({ user }),

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const data = await api.post<{ accessToken: string; user: User }>("/auth/login", { email, password });
      setAccessToken(data.accessToken);
      set({ user: data.user, isLoading: false });
      return data.user;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true });
    try {
      const data = await api.post<{ accessToken: string; user: User }>("/auth/register", { name, email, password });
      setAccessToken(data.accessToken);
      set({ user: data.user, isLoading: false });
      return data.user;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    await api.post("/auth/logout").catch(() => {});
    setAccessToken(null);
    set({ user: null });
  },

  fetchMe: async () => {
    try {
      const data = await api.get<{ user: User }>("/auth/me");
      set({ user: data.user, isInitialized: true });
    } catch {
      set({ user: null, isInitialized: true });
    }
  },
}));
