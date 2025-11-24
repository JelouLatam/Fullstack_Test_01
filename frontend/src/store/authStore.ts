import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, AuthResponse } from "../types";
import { STORAGE_KEYS } from "@constants";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (data: AuthResponse) => void;
  logout: () => void;
  setUser: (user: User) => void;
  previousUserId: string | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      previousUserId: null,

      login: (data: AuthResponse) => {
        const previousUserId = get().user?.id || null;
        localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
        set({
          user: data.user,
          token: data.token,
          isAuthenticated: true,
          previousUserId,
        });
      },

      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          previousUserId: null,
        });
      },

      setUser: (user: User) => {
        const previousUserId = get().user?.id || null;
        set({ user, previousUserId });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
