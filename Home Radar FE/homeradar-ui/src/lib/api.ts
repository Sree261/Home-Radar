/**
 * API Client for HomeRadar Spring Boot Backend
 */

import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AmenityCategory,
  UserPreference,
  BatchPreferenceSaveRequest,
  PropertyAnalysisRequest,
  PropertyAnalysisResponse,
  AmenityResult,
  UserProfileResponse,
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

/**
 * Base fetch wrapper with auth and error handling
 */
/**
 * Base fetch wrapper with auth and error handling
 */
export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: response.statusText,
    }));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  // Handle empty responses
  const text = await response.text();
  if (!text) return {} as T;

  return JSON.parse(text);
}

// ============ Auth API ============

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    return fetchApi<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    return fetchApi<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  googleLogin: async (idToken: string): Promise<AuthResponse> => {
    return fetchApi<AuthResponse>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    }
  },
};

// ============ Categories API ============

export const categoriesApi = {
  getAll: async (): Promise<AmenityCategory[]> => {
    return fetchApi<AmenityCategory[]>("/api/categories");
  },

  getDefaults: async (): Promise<AmenityCategory[]> => {
    return fetchApi<AmenityCategory[]>("/api/categories/defaults");
  },

  getByName: async (name: string): Promise<AmenityCategory> => {
    return fetchApi<AmenityCategory>(`/api/categories/name/${name}`);
  },
};

// ============ Preferences API ============

export const preferencesApi = {
  getMyPreferences: async (): Promise<UserPreference[]> => {
    return fetchApi<UserPreference[]>("/api/preferences/me");
  },

  saveBatch: async (request: BatchPreferenceSaveRequest): Promise<UserPreference[]> => {
    return fetchApi<UserPreference[]>("/api/preferences/batch", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  create: async (preference: UserPreference): Promise<UserPreference> => {
    return fetchApi<UserPreference>("/api/preferences", {
      method: "POST",
      body: JSON.stringify(preference),
    });
  },

  update: async (
    id: number,
    preference: UserPreference
  ): Promise<UserPreference> => {
    return fetchApi<UserPreference>(`/api/preferences/${id}`, {
      method: "PUT",
      body: JSON.stringify(preference),
    });
  },

  delete: async (id: number): Promise<void> => {
    return fetchApi<void>(`/api/preferences/${id}`, {
      method: "DELETE",
    });
  },
};

// ============ Property Analysis API ============

export const analysisApi = {
  analyze: async (
    request: PropertyAnalysisRequest
  ): Promise<PropertyAnalysisResponse> => {
    return fetchApi<PropertyAnalysisResponse>("/api/property/analyze", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  getPlaces: async (
    request: PropertyAnalysisRequest
  ): Promise<Record<string, AmenityResult[]>> => {
    return fetchApi<Record<string, AmenityResult[]>>("/api/property/places", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },
};

// ============ User Profile API ============

export const userApi = {
  getMe: async (): Promise<UserProfileResponse> => {
    return fetchApi<UserProfileResponse>("/api/users/me");
  },

  updateMe: async (data: { name: string }): Promise<UserProfileResponse> => {
    return fetchApi<UserProfileResponse>("/api/users/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};

export default {
  auth: authApi,
  categories: categoriesApi,
  preferences: preferencesApi,
  analysis: analysisApi,
  user: userApi,
};
