/**
 * HomeRadar TypeScript Types
 * Matches the Spring Boot backend DTOs
 */

// ============ Google Identity Services Types ============

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: string;
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

// ============ Auth Types ============

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  tokenType?: string;
  email: string;
  name: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  emailVerified: boolean;
  authProvider: "LOCAL" | "GOOGLE" | "GITHUB";
}

export interface UserProfileResponse {
  id: number;
  email: string;
  name: string;
  emailVerified: boolean;
  authProvider: "LOCAL" | "GOOGLE" | "GITHUB";
  createdAt: string;
}

// ============ Amenity Types ============

export interface AmenityCategory {
  id: number;
  name: string;
  description: string;
  isDefault: boolean;
}

export type Priority = "MUST_HAVE" | "IMPORTANT" | "NICE_TO_HAVE";

export interface UserPreference {
  id?: number;
  amenityType: string;
  priority: Priority;
  maxDistance: number; // in meters
  minRating?: number;
  minReviews?: number;
}

export interface BatchPreferenceSaveRequest {
  preferences: UserPreference[];
}

// ============ Analysis Types ============

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface PropertyAnalysisRequest {
  address: string;
  includeTravelTimes?: boolean;
  preferences: PreferenceInput[];
}

export interface PreferenceInput {
  amenityType: string;
  priority: Priority;
  maxDistance: number;
  minRating?: number;
  minReviews?: number;
}

export interface PropertyAnalysisResponse {
  address: string;
  coordinates: Coordinates;
  overallScore: number;
  hasDealbreakers: boolean;
  dealbreakers: string[];
  scoreBreakdown: ScoreBreakdown[];
  amenitiesByCategory: Record<string, AmenityResult[]>;
  totalAmenitiesFound: number;
  categoriesSearched: number;
}

export interface ScoreBreakdown {
  category: string;
  priority: Priority;
  score: number;
  weight: number;
  found: boolean;
  message: string;
  closestPlaceName?: string;
  closestDistance?: number;
  closestRating?: number;
  closestReviews?: number;
  walkingTime?: string;
  drivingTime?: string;
}

export interface AmenityResult {
  placeId: string;
  name: string;
  type: string;
  category: string;
  address: string;
  coordinates: Coordinates;
  distance: number;
  walkingTime?: TravelInfo;
  drivingTime?: TravelInfo;
  transitTime?: TravelInfo;
  rating?: number;
  reviewCount?: number;
  isClosest: boolean;
  score: number;
  googleMapsUrl?: string;
}

export interface TravelInfo {
  durationSeconds: number;
  durationMinutes: number;
  distanceMeters?: number;
  durationText: string;
  distanceText?: string;
}

// ============ UI State Types ============

export interface AnalysisState {
  isLoading: boolean;
  progress: number;
  currentStep: string;
  result?: PropertyAnalysisResponse;
  error?: string;
}

export interface PreferenceCardData {
  amenityType: string;
  displayName: string;
  description: string;
  icon: string;
  iconColor: string;
  priority: Priority;
  maxDistance: number;
  minRating?: number;
  minReviews?: number;
}

// ============ API Response Types ============

export interface ApiError {
  message: string;
  status: number;
  timestamp: string;
}
