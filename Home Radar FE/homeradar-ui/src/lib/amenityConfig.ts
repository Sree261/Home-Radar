/**
 * Shared amenity styling configuration
 * Single source of truth for icons and colors used across the application
 */

export interface AmenityStyle {
  icon: string;           // Material Symbol icon name
  color: string;          // Hex color for map markers
  tailwindColor: string;  // Tailwind color name for config cards
}

/**
 * Complete amenity styles configuration
 * Icons sourced from page.tsx (user-facing), colors assigned uniquely
 */
export const AMENITY_STYLES: Record<string, AmenityStyle> = {
  // ========== Healthcare ==========
  hospital: {
    icon: "local_hospital",
    color: "#dc2626",
    tailwindColor: "red",
  },
  pharmacy: {
    icon: "medication",
    color: "#e11d48",
    tailwindColor: "rose",
  },
  dentist: {
    icon: "dentistry",
    color: "#db2777",
    tailwindColor: "pink",
  },
  doctor: {
    icon: "medical_services",
    color: "#c026d3",
    tailwindColor: "fuchsia",
  },

  // ========== Education ==========
  school: {
    icon: "school",
    color: "#2563eb",
    tailwindColor: "blue",
  },
  primary_school: {
    icon: "school",
    color: "#3b82f6",
    tailwindColor: "blue",
  },
  secondary_school: {
    icon: "school",
    color: "#1d4ed8",
    tailwindColor: "blue",
  },
  university: {
    icon: "school",
    color: "#7c3aed",
    tailwindColor: "violet",
  },
  library: {
    icon: "local_library",
    color: "#9333ea",
    tailwindColor: "purple",
  },

  // ========== Shopping ==========
  supermarket: {
    icon: "shopping_cart",
    color: "#059669",
    tailwindColor: "emerald",
  },
  grocery_store: {
    icon: "storefront",
    color: "#10b981",
    tailwindColor: "emerald",
  },
  shopping_mall: {
    icon: "local_mall",
    color: "#0891b2",
    tailwindColor: "cyan",
  },
  convenience_store: {
    icon: "store",
    color: "#14b8a6",
    tailwindColor: "teal",
  },

  // ========== Recreation ==========
  gym: {
    icon: "fitness_center",
    color: "#ea580c",
    tailwindColor: "orange",
  },
  park: {
    icon: "park",
    color: "#16a34a",
    tailwindColor: "green",
  },
  restaurant: {
    icon: "restaurant",
    color: "#f59e0b",
    tailwindColor: "amber",
  },
  cafe: {
    icon: "local_cafe",
    color: "#92400e",
    tailwindColor: "amber",
  },
  movie_theater: {
    icon: "theaters",
    color: "#a855f7",
    tailwindColor: "purple",
  },

  // ========== Finance ==========
  bank: {
    icon: "account_balance",
    color: "#0284c7",
    tailwindColor: "sky",
  },
  atm: {
    icon: "local_atm",
    color: "#0369a1",
    tailwindColor: "sky",
  },

  // ========== Transit ==========
  transit_station: {
    icon: "train",
    color: "#ca8a04",
    tailwindColor: "yellow",
  },
  bus_station: {
    icon: "directions_bus",
    color: "#eab308",
    tailwindColor: "yellow",
  },
  subway_station: {
    icon: "subway",
    color: "#8b5cf6",
    tailwindColor: "violet",
  },
  train_station: {
    icon: "train",
    color: "#d97706",
    tailwindColor: "amber",
  },

  // ========== Services ==========
  gas_station: {
    icon: "local_gas_station",
    color: "#65a30d",
    tailwindColor: "lime",
  },
  post_office: {
    icon: "local_post_office",
    color: "#0d9488",
    tailwindColor: "teal",
  },
  police: {
    icon: "local_police",
    color: "#1e40af",
    tailwindColor: "blue",
  },
  fire_station: {
    icon: "local_fire_department",
    color: "#b91c1c",
    tailwindColor: "red",
  },

  // ========== Additional ==========
  airport: {
    icon: "local_airport",
    color: "#64748b",
    tailwindColor: "slate",
  },
  place_of_worship: {
    icon: "church",
    color: "#a21caf",
    tailwindColor: "fuchsia",
  },
  bar: {
    icon: "local_bar",
    color: "#6366f1",
    tailwindColor: "indigo",
  },
};

/**
 * Tailwind color class mappings for configuration cards
 * Maps color names to Tailwind utility classes
 */
export const colorClasses: Record<string, string> = {
  red: "bg-red-500/20 text-red-400",
  rose: "bg-rose-500/20 text-rose-400",
  pink: "bg-pink-500/20 text-pink-400",
  fuchsia: "bg-fuchsia-500/20 text-fuchsia-400",
  purple: "bg-purple-500/20 text-purple-400",
  violet: "bg-violet-500/20 text-violet-400",
  indigo: "bg-indigo-500/20 text-indigo-400",
  blue: "bg-blue-500/20 text-blue-400",
  sky: "bg-sky-500/20 text-sky-400",
  cyan: "bg-cyan-500/20 text-cyan-400",
  teal: "bg-teal-500/20 text-teal-400",
  emerald: "bg-emerald-500/20 text-emerald-400",
  green: "bg-green-500/20 text-green-400",
  lime: "bg-lime-500/20 text-lime-400",
  yellow: "bg-yellow-500/20 text-yellow-400",
  amber: "bg-amber-500/20 text-amber-400",
  orange: "bg-orange-500/20 text-orange-400",
  slate: "bg-slate-500/20 text-slate-400",
};

/**
 * Get amenity style configuration with fallback
 * @param type - Amenity type (e.g., "hospital", "School", "Bus Station")
 * @returns AmenityStyle configuration
 */
export function getAmenityStyle(type: string): AmenityStyle {
  const normalized = type.toLowerCase().replace(/\s+/g, "_");
  return (
    AMENITY_STYLES[normalized] || {
      icon: "place",
      color: "#6b7280",
      tailwindColor: "slate",
    }
  );
}

/**
 * Category definitions for browsing amenities
 * Groups the 27 amenity types into logical categories
 */
export interface AmenityCategoryGroup {
  name: string;
  icon: string;
  colorClass: string;
  amenityTypes: string[];
}

export const AMENITY_CATEGORIES: AmenityCategoryGroup[] = [
  {
    name: "Healthcare",
    icon: "local_hospital",
    colorClass: "red",
    amenityTypes: ["hospital", "pharmacy", "dentist", "doctor"],
  },
  {
    name: "Education",
    icon: "school",
    colorClass: "blue",
    amenityTypes: ["school", "primary_school", "secondary_school", "university", "library"],
  },
  {
    name: "Shopping",
    icon: "shopping_cart",
    colorClass: "emerald",
    amenityTypes: ["supermarket", "grocery_store", "shopping_mall", "convenience_store"],
  },
  {
    name: "Recreation",
    icon: "sports_esports",
    colorClass: "orange",
    amenityTypes: ["gym", "park", "restaurant", "cafe", "movie_theater", "bar"],
  },
  {
    name: "Finance",
    icon: "account_balance",
    colorClass: "sky",
    amenityTypes: ["bank", "atm"],
  },
  {
    name: "Transport",
    icon: "directions_transit",
    colorClass: "yellow",
    amenityTypes: ["transit_station", "bus_station", "subway_station", "train_station", "airport"],
  },
  {
    name: "Services",
    icon: "home_repair_service",
    colorClass: "teal",
    amenityTypes: ["gas_station", "post_office", "police", "fire_station", "place_of_worship"],
  },
];

/**
 * Get all amenities organized by category
 * @returns Array of category groups with their amenity types and styles
 */
export function getCategorizedAmenities(): Array<{
  category: AmenityCategoryGroup;
  amenities: Array<{ type: string; style: AmenityStyle }>;
}> {
  return AMENITY_CATEGORIES.map((category) => ({
    category,
    amenities: category.amenityTypes.map((type) => ({
      type,
      style: getAmenityStyle(type),
    })),
  }));
}
