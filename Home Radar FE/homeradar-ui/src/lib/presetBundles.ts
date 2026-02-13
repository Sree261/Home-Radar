/**
 * Preset Bundles for Quick Amenity Configuration
 * 
 * These bundles provide quick-start configurations for different lifestyle personas.
 * Each bundle contains pre-configured amenity preferences with sensible defaults.
 */

import type { Priority } from "@/types";

/** Single amenity entry within a preset bundle */
export interface PresetAmenityEntry {
    amenityType: string;
    priority: Priority;
    maxDistance: number;    // in meters
    minRating: number;
    minReviews?: number;
}

/** A complete preset bundle with metadata */
export interface PresetBundle {
    id: string;
    name: string;
    description: string;
    icon: string;           // Material Symbol icon name
    colorClass: string;     // Tailwind color class for styling
    amenities: PresetAmenityEntry[];
}

/**
 * Family Preset Bundle
 * Focus: Education, parks, healthcare, daily necessities
 */
const familyBundle: PresetBundle = {
    id: "family",
    name: "Family",
    description: "Schools, parks, healthcare & daily essentials",
    icon: "family_restroom",
    colorClass: "blue",
    amenities: [
        { amenityType: "school", priority: "MUST_HAVE", maxDistance: 3000, minRating: 4.0 },
        { amenityType: "primary_school", priority: "MUST_HAVE", maxDistance: 2500, minRating: 4.0 },
        { amenityType: "park", priority: "IMPORTANT", maxDistance: 2000, minRating: 4.0 },
        { amenityType: "supermarket", priority: "IMPORTANT", maxDistance: 3000, minRating: 4.0 },
        { amenityType: "hospital", priority: "IMPORTANT", maxDistance: 8000, minRating: 4.0 },
        { amenityType: "pharmacy", priority: "NICE_TO_HAVE", maxDistance: 3000, minRating: 4.0 },
        { amenityType: "library", priority: "NICE_TO_HAVE", maxDistance: 5000, minRating: 4.0 },
    ],
};

/**
 * Young Professional Preset Bundle
 * Focus: Fitness, dining, nightlife, transit connectivity
 */
const youngProfessionalBundle: PresetBundle = {
    id: "young_professional",
    name: "Young Professional",
    description: "Fitness, dining, nightlife & transit access",
    icon: "work",
    colorClass: "violet",
    amenities: [
        { amenityType: "gym", priority: "MUST_HAVE", maxDistance: 2000, minRating: 4.2 },
        { amenityType: "cafe", priority: "IMPORTANT", maxDistance: 1500, minRating: 4.0 },
        { amenityType: "restaurant", priority: "IMPORTANT", maxDistance: 2000, minRating: 4.0 },
        { amenityType: "bar", priority: "NICE_TO_HAVE", maxDistance: 2500, minRating: 4.0 },
        { amenityType: "transit_station", priority: "MUST_HAVE", maxDistance: 1500, minRating: 3.5 },
        { amenityType: "subway_station", priority: "IMPORTANT", maxDistance: 1500, minRating: 3.5 },
        { amenityType: "supermarket", priority: "IMPORTANT", maxDistance: 2000, minRating: 4.0 },
    ],
};

/**
 * Retiree Preset Bundle
 * Focus: Healthcare, quiet recreation, daily conveniences
 */
const retireeBundle: PresetBundle = {
    id: "retiree",
    name: "Retiree",
    description: "Healthcare, peaceful recreation & conveniences",
    icon: "elderly",
    colorClass: "emerald",
    amenities: [
        { amenityType: "hospital", priority: "MUST_HAVE", maxDistance: 5000, minRating: 4.0 },
        { amenityType: "pharmacy", priority: "MUST_HAVE", maxDistance: 2000, minRating: 4.0 },
        { amenityType: "doctor", priority: "IMPORTANT", maxDistance: 3000, minRating: 4.2 },
        { amenityType: "park", priority: "IMPORTANT", maxDistance: 1500, minRating: 4.0 },
        { amenityType: "supermarket", priority: "IMPORTANT", maxDistance: 2000, minRating: 4.0 },
        { amenityType: "library", priority: "NICE_TO_HAVE", maxDistance: 4000, minRating: 4.0 },
        { amenityType: "place_of_worship", priority: "NICE_TO_HAVE", maxDistance: 3000, minRating: 4.0 },
    ],
};

/**
 * All available preset bundles
 */
export const PRESET_BUNDLES: PresetBundle[] = [
    familyBundle,
    youngProfessionalBundle,
    retireeBundle,
];

/**
 * Get a preset bundle by its ID
 * @param id - The bundle ID (e.g., "family", "young_professional", "retiree")
 * @returns The preset bundle or undefined if not found
 */
export function getPresetBundle(id: string): PresetBundle | undefined {
    return PRESET_BUNDLES.find(bundle => bundle.id === id);
}

/**
 * Get all preset bundles
 * @returns Array of all available preset bundles
 */
export function getAllPresetBundles(): PresetBundle[] {
    return PRESET_BUNDLES;
}
