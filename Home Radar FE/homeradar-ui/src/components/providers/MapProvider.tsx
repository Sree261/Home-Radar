"use client";

import { APIProvider } from "@vis.gl/react-google-maps";

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

interface MapProviderProps {
  children: React.ReactNode;
}

/**
 * Provides Google Maps API context to child components.
 * Wrap any component that uses Google Maps with this provider.
 */
export function MapProvider({ children }: MapProviderProps) {
  if (!GOOGLE_MAPS_API_KEY) {
    console.warn(
      "Google Maps API key not found. Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local"
    );
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      libraries={["places", "marker"]}
    >
      {children}
    </APIProvider>
  );
}
