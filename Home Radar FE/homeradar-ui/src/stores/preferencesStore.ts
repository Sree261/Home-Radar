/**
 * Preferences Store - Zustand state management for user amenity preferences
 *
 * Features:
 * - Fetches preferences from backend for authenticated users
 * - Falls back to localStorage for unauthenticated users
 * - Debounced auto-save when preferences change
 * - Handles SSR hydration correctly
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useRef, useCallback } from "react";
import type { UserPreference, PreferenceCardData } from "@/types";
import { preferencesApi } from "@/lib/api";
import { useAuthStore } from "./authStore";

interface PreferencesState {
    preferences: PreferenceCardData[];
    isLoading: boolean;
    isSaving: boolean;
    error: string | null;
    lastSynced: Date | null;
    _hasHydrated: boolean;

    // Actions
    setPreferences: (preferences: PreferenceCardData[]) => void;
    updatePreference: (amenityType: string, updates: Partial<PreferenceCardData>) => void;
    addPreference: (preference: PreferenceCardData) => void;
    removePreference: (amenityType: string) => void;
    fetchFromBackend: () => Promise<void>;
    saveToBackend: () => Promise<void>;
    clearError: () => void;
    setHasHydrated: (state: boolean) => void;
}

// Convert backend preference to card data format
function toCardData(pref: UserPreference): PreferenceCardData {
    return {
        amenityType: pref.amenityType,
        displayName: formatDisplayName(pref.amenityType),
        description: "",
        icon: getIconForType(pref.amenityType),
        iconColor: getColorForPriority(pref.priority),
        priority: pref.priority,
        maxDistance: pref.maxDistance,
        minRating: pref.minRating,
        minReviews: pref.minReviews,
    };
}

// Convert card data to backend preference format
function toUserPreference(card: PreferenceCardData): UserPreference {
    return {
        amenityType: card.amenityType,
        priority: card.priority,
        maxDistance: card.maxDistance,
        minRating: card.minRating,
        minReviews: card.minReviews,
    };
}

// Format amenity type to display name (e.g., "grocery_store" -> "Grocery Store")
function formatDisplayName(type: string): string {
    return type
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

// Get icon for amenity type (matches existing UI patterns)
function getIconForType(type: string): string {
    const iconMap: Record<string, string> = {
        grocery_store: "🛒",
        supermarket: "🏪",
        pharmacy: "💊",
        hospital: "🏥",
        gym: "💪",
        park: "🌳",
        school: "🏫",
        restaurant: "🍽️",
        cafe: "☕",
        bank: "🏦",
        atm: "💳",
        gas_station: "⛽",
        transit_station: "🚇",
        bus_station: "🚌",
    };
    return iconMap[type] || "📍";
}

// Get color based on priority
function getColorForPriority(priority: string): string {
    switch (priority) {
        case "MUST_HAVE":
            return "text-red-500";
        case "IMPORTANT":
            return "text-amber-500";
        case "NICE_TO_HAVE":
            return "text-emerald-500";
        default:
            return "text-gray-500";
    }
}

export const usePreferencesStore = create<PreferencesState>()(
    persist(
        (set, get) => ({
            preferences: [],
            isLoading: false,
            isSaving: false,
            error: null,
            lastSynced: null,
            _hasHydrated: false,

            setPreferences: (preferences: PreferenceCardData[]) => {
                set({ preferences });
            },

            updatePreference: (amenityType: string, updates: Partial<PreferenceCardData>) => {
                const { preferences } = get();
                const updated = preferences.map((p) =>
                    p.amenityType === amenityType
                        ? { ...p, ...updates, iconColor: updates.priority ? getColorForPriority(updates.priority) : p.iconColor }
                        : p
                );
                set({ preferences: updated });
            },

            addPreference: (preference: PreferenceCardData) => {
                const { preferences } = get();
                if (!preferences.find((p) => p.amenityType === preference.amenityType)) {
                    set({ preferences: [...preferences, preference] });
                }
            },

            removePreference: (amenityType: string) => {
                const { preferences } = get();
                set({ preferences: preferences.filter((p) => p.amenityType !== amenityType) });
            },

            fetchFromBackend: async () => {
                set({ isLoading: true, error: null });
                try {
                    const backendPrefs = await preferencesApi.getMyPreferences();
                    const cardData = backendPrefs.map(toCardData);
                    set({
                        preferences: cardData,
                        isLoading: false,
                        lastSynced: new Date(),
                    });
                } catch (error) {
                    set({
                        error: error instanceof Error ? error.message : "Failed to load preferences",
                        isLoading: false,
                    });
                }
            },

            saveToBackend: async () => {
                const { preferences } = get();
                set({ isSaving: true, error: null });
                try {
                    const userPrefs = preferences.map(toUserPreference);
                    await preferencesApi.saveBatch({ preferences: userPrefs });
                    set({
                        isSaving: false,
                        lastSynced: new Date(),
                    });
                } catch (error) {
                    set({
                        error: error instanceof Error ? error.message : "Failed to save preferences",
                        isSaving: false,
                    });
                }
            },

            clearError: () => set({ error: null }),

            setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),
        }),
        {
            name: "homeradar-preferences",
            partialize: (state) => ({
                preferences: state.preferences,
                lastSynced: state.lastSynced,
            }),
            skipHydration: true,
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);

/**
 * Hook to handle preferences hydration and sync with backend.
 * - For authenticated users: fetches from backend on mount
 * - For unauthenticated users: uses localStorage
 */
export function usePreferencesHydration() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const hasHydrated = usePreferencesStore((state) => state._hasHydrated);
    const fetchFromBackend = usePreferencesStore((state) => state.fetchFromBackend);

    useEffect(() => {
        // First, hydrate from localStorage
        usePreferencesStore.persist.rehydrate();
    }, []);

    useEffect(() => {
        // If authenticated and hydrated, fetch fresh data from backend
        if (hasHydrated && isAuthenticated) {
            fetchFromBackend();
        }
    }, [hasHydrated, isAuthenticated, fetchFromBackend]);

    return hasHydrated;
}

/**
 * Hook for debounced auto-save of preferences.
 * Call this in components that modify preferences.
 * @param delay - Debounce delay in milliseconds (default: 1500ms)
 */
export function usePreferencesAutoSave(delay = 1500) {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const preferences = usePreferencesStore((state) => state.preferences);
    const saveToBackend = usePreferencesStore((state) => state.saveToBackend);
    const isSaving = usePreferencesStore((state) => state.isSaving);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const prevPreferencesRef = useRef<string>("");

    const save = useCallback(() => {
        if (isAuthenticated) {
            saveToBackend();
        }
    }, [isAuthenticated, saveToBackend]);

    useEffect(() => {
        const currentPrefs = JSON.stringify(preferences);

        // Skip if preferences haven't actually changed
        if (currentPrefs === prevPreferencesRef.current) {
            return;
        }

        // Skip initial render (empty to populated)
        if (prevPreferencesRef.current === "") {
            prevPreferencesRef.current = currentPrefs;
            return;
        }

        prevPreferencesRef.current = currentPrefs;

        // Clear existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Set new debounced save
        timeoutRef.current = setTimeout(() => {
            save();
        }, delay);

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [preferences, save, delay]);

    return { isSaving };
}
