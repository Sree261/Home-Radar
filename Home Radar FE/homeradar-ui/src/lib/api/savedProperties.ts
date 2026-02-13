import { fetchApi } from '../api';

export interface SavePropertyData {
    address: string;
    latitude: number;
    longitude: number;
    overallScore: number;
    hasDealbreakers: boolean;
    dealbreakers?: string[];
    scoreBreakdown?: Record<string, any>;
    amenitiesByCategory?: Record<string, any[]>;
    analyzedAt?: string;
}

export interface SavedProperty {
    id: number;
    address: string;
    city: string;
    latitude: number;
    longitude: number;
    overallScore: number;
    hasDealbreakers: boolean;
    analyzedAt: string;
    createdAt: string;
    // Optional fields for detail view
    scoreBreakdown?: Record<string, any>;
    amenitiesByCategory?: Record<string, any[]>;
    dealbreakers?: string[];
}

export async function saveProperty(data: SavePropertyData): Promise<SavedProperty> {
    return fetchApi<SavedProperty>("/api/saved-properties", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export async function getSavedProperties(): Promise<SavedProperty[]> {
    return fetchApi<SavedProperty[]>("/api/saved-properties");
}

export async function getSavedPropertyById(id: number): Promise<SavedProperty> {
    return fetchApi<SavedProperty>(`/api/saved-properties/${id}`);
}

export async function deleteSavedProperty(id: number): Promise<void> {
    return fetchApi<void>(`/api/saved-properties/${id}`, {
        method: "DELETE",
    });
}

export async function isPropertySaved(address: string): Promise<boolean> {
    const response = await fetchApi<{ saved: boolean }>(
        `/api/saved-properties/check?address=${encodeURIComponent(address)}`
    );
    return response.saved;
}
