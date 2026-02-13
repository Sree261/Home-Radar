"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";

/**
 * Provider component that handles Zustand store hydration.
 *
 * This prevents SSR hydration mismatch by:
 * 1. Not hydrating the store during SSR
 * 2. Rehydrating from localStorage after client mount
 * 3. Children render with consistent state
 */
export function AuthHydrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Rehydrate the auth store from localStorage after mount
    useAuthStore.persist.rehydrate();
  }, []);

  return <>{children}</>;
}
