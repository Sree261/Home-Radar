/**
 * Auth Store - Zustand state management for authentication
 *
 * Uses skipHydration to prevent SSR/client hydration mismatch.
 * The store must be manually rehydrated after mount using useAuthHydration().
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import type { User } from "@/types";
import { authApi } from "@/lib/api";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  _hasHydrated: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  setUser: (user: User) => void;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      _hasHydrated: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login({ email, password });
          localStorage.setItem("token", response.token);
          if (response.refreshToken) {
            localStorage.setItem("refreshToken", response.refreshToken);
          }
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : "Login failed",
            isLoading: false,
          });
          throw error;
        }
      },

      register: async (email: string, password: string, name: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.register({ email, password, name });
          localStorage.setItem("token", response.token);
          if (response.refreshToken) {
            localStorage.setItem("refreshToken", response.refreshToken);
          }
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({
            error:
              error instanceof Error ? error.message : "Registration failed",
            isLoading: false,
          });
          throw error;
        }
      },

      googleLogin: async (idToken: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.googleLogin(idToken);
          localStorage.setItem("token", response.token);
          if (response.refreshToken) {
            localStorage.setItem("refreshToken", response.refreshToken);
          }
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          // Handle 409 conflict specifically
          const errorMessage = error instanceof Error ? error.message : "Google sign-in failed";
          const is409 = errorMessage.includes("account with this email already exists") ||
                        errorMessage.includes("409");

          set({
            error: is409
              ? "An account with this email already exists. Please sign in with email and password."
              : errorMessage,
            isLoading: false,
          });
          throw error;
        }
      },

      logout: () => {
        // 1. Clear API-managed tokens from localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
        }

        // 2. Reset store state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });

        // 3. Clear Zustand persisted storage to prevent stale rehydration
        useAuthStore.persist.clearStorage();
      },

      clearError: () => set({ error: null }),

      setUser: (user: User) => set({ user }),

      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),
    }),
    {
      name: "homeradar-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      // Skip automatic hydration to prevent SSR mismatch
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

/**
 * Hook to handle store hydration on client mount.
 * Use this in a top-level component to rehydrate the store.
 */
export function useAuthHydration() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Rehydrate the store from localStorage
    useAuthStore.persist.rehydrate();
    setHydrated(true);
  }, []);

  return hydrated;
}
