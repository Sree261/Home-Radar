"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from "@vis.gl/react-google-maps";
import type {
  PropertyAnalysisResponse,
  AmenityResult,
} from "@/types";
import { getAmenityStyle } from "@/lib/amenityConfig";

interface ResultsMapProps {
  result: PropertyAnalysisResponse;
  className?: string;
  visibleCategories: Set<string>;
  onToggleCategory?: (category: string) => void;
  selectedPlaceId?: string | null;
  onMarkerClick?: (category: string) => void;
}

// Wrapper to match expected return shape for markers
function getCategoryStyle(category: string) {
  const style = getAmenityStyle(category);
  return { bg: style.color, text: "white", icon: style.icon };
}

/**
 * ResultsMap - Displays property analysis results on an interactive map
 *
 * Features:
 * - Property marker at center
 * - Color-coded amenity markers by category
 * - InfoWindow popups with amenity details
 * - Interactive legend with category filters
 */
export function ResultsMap({ result, className = "", visibleCategories, selectedPlaceId, onMarkerClick }: ResultsMapProps) {
  const [selectedAmenities, setSelectedAmenities] = useState<AmenityResult[] | null>(
    null
  );

  // Get map instance for programmatic control
  const map = useMap();

  // Default camera settings (uncontrolled)
  const defaultCenter = { lat: result.coordinates.lat, lng: result.coordinates.lon };
  const defaultZoom = 14;

  // Auto-fit map bounds to show property + visible amenities
  useEffect(() => {
    if (!map) return;

    const bounds = new google.maps.LatLngBounds();

    // Always include the property location
    bounds.extend({ lat: result.coordinates.lat, lng: result.coordinates.lon });

    // Include visible amenity locations
    let amenityCount = 0;
    Object.entries(result.amenitiesByCategory).forEach(([category, amenities]) => {
      if (visibleCategories.size === 0 || visibleCategories.has(category)) {
        amenities.forEach(amenity => {
          bounds.extend({ lat: amenity.coordinates.lat, lng: amenity.coordinates.lon });
          amenityCount++;
        });
      }
    });

    // Only fitBounds if we have amenities to show (otherwise just center on property)
    if (amenityCount > 0) {
      // Adjust padding based on screen size (handled via media queries in JS or fixed safe values)
      // Mobile needs more bottom padding because of the ResultsSheet
      const isMobile = window.innerWidth < 640;
      map.fitBounds(bounds, {
        top: 80,
        right: 20,
        bottom: isMobile ? 240 : 20, // Adjusted to match ResultsSheet min(280px, 40vh) height
        left: 20
      });

      // Cap maximum zoom (too close) and minimum zoom (too wide)
      const listener = google.maps.event.addListenerOnce(map, 'idle', () => {
        const currentZoom = map.getZoom();
        if (currentZoom) {
          if (currentZoom > 16) {
            map.setZoom(16);
          } else if (currentZoom < 13) {
            // Prevent zooming out too far - keeps focus on property even if some amenities are off-screen
            map.setZoom(13);
            map.setCenter({ lat: result.coordinates.lat, lng: result.coordinates.lon });
          }
        }
      });
    } else {
      // No amenities visible, center on property with default zoom
      map.setCenter({ lat: result.coordinates.lat, lng: result.coordinates.lon });
      map.setZoom(14);
    }
  }, [map, result.coordinates.lat, result.coordinates.lon, result.amenitiesByCategory, visibleCategories]);

  // Group and filter amenities based on active categories
  const groupedAmenities = useMemo(() => {
    const map = new Map<string, AmenityResult[]>();
    Object.entries(result.amenitiesByCategory).forEach(([category, categoryAmenities]) => {
      // If no filters active, show all; otherwise only show active categories
      if (visibleCategories.size === 0 || visibleCategories.has(category)) {
        categoryAmenities.forEach(amenity => {
          const existing = map.get(amenity.placeId) || [];
          map.set(amenity.placeId, [...existing, amenity]);
        });
      }
    });
    return map;
  }, [result.amenitiesByCategory, visibleCategories]);

  return (
    <div className={`relative ${className}`}>
      {/* Map */}
      <div className="w-full h-full rounded-lg sm:rounded-xl overflow-hidden border border-[#233648]">
        <GoogleMap
          defaultCenter={defaultCenter}
          defaultZoom={defaultZoom}
          mapId="homeradar-results-map"
          gestureHandling="greedy"
          disableDefaultUI={false}
          zoomControl={true}
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={true}
          styles={mapStyles}
        >
          {/* Property marker */}
          <AdvancedMarker position={{ lat: result.coordinates.lat, lng: result.coordinates.lon }}>
            <div className="relative">
              <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-[#d946ef] text-white px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shadow-lg z-10">
                Your Property
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-[#d946ef]" />
              </div>
              <div className="w-12 h-12 bg-[#d946ef] rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-2xl">
                  home
                </span>
              </div>
            </div>
          </AdvancedMarker>

          {/* Amenity markers */}
          {Array.from(groupedAmenities.entries()).map(([placeId, amenities]) => (
            <AmenityMarker
              key={placeId}
              amenities={amenities}
              onClick={() => {
                setSelectedAmenities(amenities);
                onMarkerClick?.(amenities[0].category);
              }}
              isSelected={selectedAmenities?.[0].placeId === placeId || selectedPlaceId === placeId}
            />
          ))}

          {/* InfoWindow for selected amenity */}
          {selectedAmenities && selectedAmenities.length > 0 && (
            <InfoWindow
              position={{
                lat: selectedAmenities[0].coordinates.lat,
                lng: selectedAmenities[0].coordinates.lon,
              }}
              onCloseClick={() => setSelectedAmenities(null)}
            >
              <AmenityInfoContent
                amenities={selectedAmenities}
              />
            </InfoWindow>
          )}
        </GoogleMap>
      </div>

      {/* Score overlay */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-[#111a22]/95 backdrop-blur-sm rounded-xl border border-[#233648] p-2 sm:p-4 shadow-xl max-w-[160px] sm:max-w-none">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-lg sm:text-xl font-bold ${result.overallScore >= 70
              ? "bg-green-500/20 text-green-400"
              : result.overallScore >= 50
                ? "bg-yellow-500/20 text-yellow-400"
                : "bg-red-500/20 text-red-400"
              }`}
          >
            {Math.round(result.overallScore)}
          </div>
          <div>
            <p className="text-white font-semibold text-sm sm:text-base">Overall Score</p>
            <p className="text-[#92adc9] text-sm">
              {result.totalAmenitiesFound} found
            </p>
          </div>
        </div>
        {result.hasDealbreakers && (
          <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-red-400 text-sm font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-lg">warning</span>
              Dealbreakers found
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Individual amenity marker component
 */
interface AmenityMarkerProps {
  amenities: AmenityResult[];
  onClick: () => void;
  isSelected: boolean;
}

function AmenityMarker({ amenities, onClick, isSelected }: AmenityMarkerProps) {
  // Use the first amenity for visual style (icon/color)
  const mainAmenity = amenities[0];
  const style = getCategoryStyle(mainAmenity.category);

  // Check if any of the amenities at this location are the closest in their category
  const isAnyClosest = amenities.some(a => a.isClosest);

  return (
    <AdvancedMarker
      position={{
        lat: mainAmenity.coordinates.lat,
        lng: mainAmenity.coordinates.lon,
      }}
      onClick={onClick}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-transform ${isSelected ? "scale-125 ring-2 ring-white" : "hover:scale-110"
          } ${isAnyClosest ? "ring-2 ring-yellow-400" : ""}`}
        style={{ backgroundColor: style.bg }}
      >
        <span
          className="material-symbols-outlined text-base"
          style={{ color: style.text }}
        >
          {style.icon}
        </span>
        {amenities.length > 1 && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center text-[10px] font-bold text-gray-800 border box-content border-gray-300">
            {amenities.length}
          </div>
        )}
      </div>
    </AdvancedMarker>
  );
}

/**
 * InfoWindow content for amenity details
 */
interface AmenityInfoContentProps {
  amenities: AmenityResult[];
}

function AmenityInfoContent({ amenities }: AmenityInfoContentProps) {
  const mainAmenity = amenities[0];

  return (
    <div className="p-1 min-w-[180px] max-w-[260px] sm:min-w-[200px] sm:max-w-[280px] max-h-[300px] overflow-y-auto">
      <h3 className="font-semibold text-gray-900 text-sm mb-1">{mainAmenity.name}</h3>

      <div className="flex flex-wrap gap-1 mb-2">
        {amenities.map(a => (
          <span key={a.category} className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 capitalize">
            {a.category.replace(/_/g, " ")}
          </span>
        ))}
      </div>

      <div className="space-y-1 text-xs">
        {/* Distance */}
        <div className="flex items-center gap-2 text-gray-700">
          <span className="material-symbols-outlined text-sm">straighten</span>
          <span>{(mainAmenity.distance / 1000).toFixed(2)} km away</span>
        </div>

        {/* Rating */}
        {mainAmenity.rating && (
          <div className="flex items-center gap-2 text-gray-700">
            <span className="material-symbols-outlined text-sm text-yellow-500">
              star
            </span>
            <span>
              {mainAmenity.rating.toFixed(1)}
              {mainAmenity.reviewCount && (
                <span className="text-gray-500">
                  {" "}
                  ({mainAmenity.reviewCount} reviews)
                </span>
              )}
            </span>
          </div>
        )}

        {/* Walking time */}
        {mainAmenity.walkingTime && (
          <div className="flex items-center gap-2 text-gray-700">
            <span className="material-symbols-outlined text-sm">
              directions_walk
            </span>
            <span>{mainAmenity.walkingTime.durationText}</span>
          </div>
        )}

        {/* Driving time */}
        {mainAmenity.drivingTime && (
          <div className="flex items-center gap-2 text-gray-700">
            <span className="material-symbols-outlined text-sm">
              directions_car
            </span>
            <span>{mainAmenity.drivingTime.durationText}</span>
          </div>
        )}

        {/* Categories Details List */}
        <div className="mt-3 pt-2 border-t border-gray-200 space-y-2">
          {amenities.map(amenity => (
            <div key={amenity.category} className="bg-slate-50 p-2 rounded border border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium capitalize text-slate-700">{amenity.category.replace(/_/g, " ")}</span>
                {amenity.isClosest && (
                  <span className="text-[10px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">Closest</span>
                )}
              </div>

              {amenity.isClosest && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Score contribution:</span>
                  <span
                    className={`font-semibold ${amenity.score >= 70
                      ? "text-green-600"
                      : amenity.score >= 50
                        ? "text-yellow-600"
                        : "text-red-600"
                      }`}
                  >
                    {Math.round(amenity.score)}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Automatically adjusts map bounds to fit all markers
 */

/**
 * Handles map camera updates
 */


/**
 * Dark map styles matching the app theme
 */
const mapStyles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1a2633" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a2633" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#92adc9" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d4e4f7" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#92adc9" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#1f3a2f" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b9a76" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#2a3a4a" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1a2633" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#92adc9" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#3a4a5a" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1a2633" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d4e4f7" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#2a3a4a" }],
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d4e4f7" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0e1a26" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4a6a8a" }],
  },
];
