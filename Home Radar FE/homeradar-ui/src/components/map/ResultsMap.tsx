"use client";

import { useState, useMemo } from "react";
import {
  Map,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from "@vis.gl/react-google-maps";
import type {
  PropertyAnalysisResponse,
  AmenityResult,
  ScoreBreakdown,
} from "@/types";
import { getAmenityStyle } from "@/lib/amenityConfig";

interface ResultsMapProps {
  result: PropertyAnalysisResponse;
  className?: string;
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
export function ResultsMap({ result, className = "" }: ResultsMapProps) {
  const [selectedAmenity, setSelectedAmenity] = useState<AmenityResult | null>(
    null
  );
  const [showLegend, setShowLegend] = useState(true);
  const [activeCategories, setActiveCategories] = useState<Set<string>>(new Set());

  // Get unique categories with counts
  const categoriesWithCounts = useMemo(() => {
    return Object.entries(result.amenitiesByCategory).map(([category, amenities]) => ({
      category,
      count: amenities.length,
      style: getCategoryStyle(category),
    }));
  }, [result.amenitiesByCategory]);

  // Toggle category filter
  const toggleCategory = (category: string) => {
    setActiveCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  // Flatten and filter amenities based on active categories
  const filteredAmenities = useMemo(() => {
    const amenities: AmenityResult[] = [];
    Object.entries(result.amenitiesByCategory).forEach(([category, categoryAmenities]) => {
      // If no filters active, show all; otherwise only show active categories
      if (activeCategories.size === 0 || activeCategories.has(category)) {
        amenities.push(...categoryAmenities);
      }
    });
    return amenities;
  }, [result.amenitiesByCategory, activeCategories]);

  // Get unique categories for reference
  const categories = useMemo(() => {
    return Object.keys(result.amenitiesByCategory);
  }, [result.amenitiesByCategory]);

  // Calculate map bounds to fit all markers
  const mapCenter = {
    lat: result.coordinates.lat,
    lng: result.coordinates.lon,
  };

  return (
    <div className={`relative ${className}`}>
      {/* Map */}
      <div className="w-full h-[500px] rounded-xl overflow-hidden border border-[#233648]">
        <Map
          defaultCenter={mapCenter}
          defaultZoom={14}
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
          <AdvancedMarker position={mapCenter}>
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
          {filteredAmenities.map((amenity: AmenityResult) => (
            <AmenityMarker
              key={amenity.placeId}
              amenity={amenity}
              onClick={() => setSelectedAmenity(amenity)}
              isSelected={selectedAmenity?.placeId === amenity.placeId}
            />
          ))}

          {/* InfoWindow for selected amenity */}
          {selectedAmenity && (
            <InfoWindow
              position={{
                lat: selectedAmenity.coordinates.lat,
                lng: selectedAmenity.coordinates.lon,
              }}
              onCloseClick={() => setSelectedAmenity(null)}
            >
              <AmenityInfoContent
                amenity={selectedAmenity}
                scoreBreakdown={result.scoreBreakdown.find(
                  (s) => s.category === selectedAmenity.category
                )}
              />
            </InfoWindow>
          )}

          {/* Fit bounds to all markers */}
          <MapBoundsHandler
            propertyLocation={mapCenter}
            amenities={filteredAmenities}
          />
        </Map>
      </div>

      {/* Score overlay */}
      <div className="absolute top-4 left-4 bg-[#111a22]/95 backdrop-blur-sm rounded-xl border border-[#233648] p-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold ${result.overallScore >= 70
              ? "bg-green-500/20 text-green-400"
              : result.overallScore >= 50
                ? "bg-yellow-500/20 text-yellow-400"
                : "bg-red-500/20 text-red-400"
              }`}
          >
            {Math.round(result.overallScore)}
          </div>
          <div>
            <p className="text-white font-semibold">Overall Score</p>
            <p className="text-[#92adc9] text-sm">
              {result.totalAmenitiesFound} amenities found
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

      {/* Legend toggle button */}
      <button
        onClick={() => setShowLegend(!showLegend)}
        className="absolute top-4 right-4 bg-[#111a22]/95 backdrop-blur-sm rounded-lg border border-[#233648] p-2 shadow-xl hover:bg-[#1a2633] transition-colors"
      >
        <span className="material-symbols-outlined text-white">
          {showLegend ? "visibility_off" : "visibility"}
        </span>
      </button>

      {/* Interactive Legend - Horizontal at bottom */}
      {showLegend && (
        <div className="absolute bottom-4 left-4 right-4 flex justify-center pointer-events-none">
          <div className="pointer-events-auto bg-[#111a22]/95 backdrop-blur-sm rounded-xl border border-[#233648] px-4 py-3 shadow-xl max-w-[90%]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#137fec] text-sm">filter_alt</span>
                <p className="text-white font-semibold text-xs uppercase tracking-wider">Filter Amenities</p>
              </div>
              {activeCategories.size > 0 && (
                <button
                  onClick={() => setActiveCategories(new Set())}
                  className="text-[10px] text-[#137fec] hover:underline flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-xs">close</span>
                  Clear All
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Property marker - always visible */}
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#d946ef]/20 border border-[#d946ef]/30">
                <div className="w-4 h-4 bg-[#d946ef] rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-[10px]">
                    home
                  </span>
                </div>
                <span className="text-[#d946ef] text-xs font-medium">Target</span>
              </div>

              <div className="w-px h-5 bg-[#233648] mx-1" />

              {/* Category filter pills */}
              {categoriesWithCounts.map(({ category, count, style }) => {
                const isActive = activeCategories.has(category);
                return (
                  <button
                    key={category}
                    onClick={() => toggleCategory(category)}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium transition-all ${isActive
                      ? "ring-2 ring-white/50 scale-105"
                      : activeCategories.size > 0
                        ? "opacity-40 hover:opacity-100"
                        : "hover:scale-105"
                      }`}
                    style={{
                      backgroundColor: `${style.bg}20`,
                      borderColor: `${style.bg}50`,
                      borderWidth: "1px",
                      borderStyle: "solid",
                    }}
                  >
                    <div
                      className="w-4 h-4 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: style.bg }}
                    >
                      <span className="material-symbols-outlined text-white text-[10px]">
                        {style.icon}
                      </span>
                    </div>
                    <span style={{ color: style.bg }} className="capitalize">
                      {category.replace(/_/g, " ")}
                    </span>
                    <span
                      className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px]"
                      style={{ backgroundColor: `${style.bg}30`, color: style.bg }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Individual amenity marker component
 */
interface AmenityMarkerProps {
  amenity: AmenityResult;
  onClick: () => void;
  isSelected: boolean;
}

function AmenityMarker({ amenity, onClick, isSelected }: AmenityMarkerProps) {
  const style = getCategoryStyle(amenity.category);

  return (
    <AdvancedMarker
      position={{
        lat: amenity.coordinates.lat,
        lng: amenity.coordinates.lon,
      }}
      onClick={onClick}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-transform ${isSelected ? "scale-125 ring-2 ring-white" : "hover:scale-110"
          } ${amenity.isClosest ? "ring-2 ring-yellow-400" : ""}`}
        style={{ backgroundColor: style.bg }}
      >
        <span
          className="material-symbols-outlined text-base"
          style={{ color: style.text }}
        >
          {style.icon}
        </span>
      </div>
    </AdvancedMarker>
  );
}

/**
 * InfoWindow content for amenity details
 */
interface AmenityInfoContentProps {
  amenity: AmenityResult;
  scoreBreakdown?: ScoreBreakdown;
}

function AmenityInfoContent({ amenity, scoreBreakdown }: AmenityInfoContentProps) {
  return (
    <div className="p-1 min-w-[200px] max-w-[280px]">
      <h3 className="font-semibold text-gray-900 text-sm mb-1">{amenity.name}</h3>
      <p className="text-gray-500 text-xs capitalize mb-2">
        {amenity.category.replace(/_/g, " ")}
      </p>

      <div className="space-y-1 text-xs">
        {/* Distance */}
        <div className="flex items-center gap-2 text-gray-700">
          <span className="material-symbols-outlined text-sm">straighten</span>
          <span>{(amenity.distance / 1000).toFixed(2)} km away</span>
        </div>

        {/* Rating */}
        {amenity.rating && (
          <div className="flex items-center gap-2 text-gray-700">
            <span className="material-symbols-outlined text-sm text-yellow-500">
              star
            </span>
            <span>
              {amenity.rating.toFixed(1)}
              {amenity.reviewCount && (
                <span className="text-gray-500">
                  {" "}
                  ({amenity.reviewCount} reviews)
                </span>
              )}
            </span>
          </div>
        )}

        {/* Walking time */}
        {amenity.walkingTime && (
          <div className="flex items-center gap-2 text-gray-700">
            <span className="material-symbols-outlined text-sm">
              directions_walk
            </span>
            <span>{amenity.walkingTime.durationText}</span>
          </div>
        )}

        {/* Driving time */}
        {amenity.drivingTime && (
          <div className="flex items-center gap-2 text-gray-700">
            <span className="material-symbols-outlined text-sm">
              directions_car
            </span>
            <span>{amenity.drivingTime.durationText}</span>
          </div>
        )}

        {/* Score contribution */}
        {amenity.isClosest && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Score contribution:</span>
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
          </div>
        )}
      </div>

      {amenity.isClosest && (
        <div className="mt-2 bg-yellow-50 text-yellow-800 text-xs px-2 py-1 rounded">
          Closest in category
        </div>
      )}
    </div>
  );
}

/**
 * Automatically adjusts map bounds to fit all markers
 */
interface MapBoundsHandlerProps {
  propertyLocation: { lat: number; lng: number };
  amenities: AmenityResult[];
}

function MapBoundsHandler({ propertyLocation, amenities }: MapBoundsHandlerProps) {
  const map = useMap();

  // Fit bounds when amenities change
  useMemo(() => {
    if (!map || amenities.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    bounds.extend(propertyLocation);

    amenities.forEach((amenity) => {
      bounds.extend({
        lat: amenity.coordinates.lat,
        lng: amenity.coordinates.lon,
      });
    });

    // Add some padding
    map.fitBounds(bounds, { top: 100, right: 220, bottom: 20, left: 200 });
  }, [map, propertyLocation, amenities]);

  return null;
}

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
