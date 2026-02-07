"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  Map,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";

export interface SelectedLocation {
  address: string;
  lat: number;
  lng: number;
}

interface LocationPickerProps {
  onLocationSelect: (location: SelectedLocation) => void;
  initialLocation?: SelectedLocation | null;
  className?: string;
}

// Default center
const DEFAULT_CENTER = { lat: 37.7749, lng: -122.4194 }; // San Francisco
const DEFAULT_ZOOM = 12;

/**
 * LocationPicker - Interactive map for selecting a property location
 */
export function LocationPicker({
  onLocationSelect,
  initialLocation,
  className = "",
}: LocationPickerProps) {
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocation | null>(initialLocation || null);
  const [initialCenter] = useState(
    initialLocation
      ? { lat: initialLocation.lat, lng: initialLocation.lng }
      : DEFAULT_CENTER
  );
  // Track if we should pan (only on new selection, not on clear)
  const shouldPanRef = useRef(false);

  useEffect(() => {
    if (initialLocation) {
      setSelectedLocation(initialLocation);
    }
  }, [initialLocation]);

  const handleLocationSelect = useCallback(
    (location: SelectedLocation) => {
      shouldPanRef.current = true;
      setSelectedLocation(location);
      onLocationSelect(location);
    },
    [onLocationSelect]
  );

  const handleClear = useCallback(() => {
    shouldPanRef.current = false; // Don't pan when clearing
    setSelectedLocation(null);
    onLocationSelect({ address: "", lat: 0, lng: 0 });
  }, [onLocationSelect]);

  return (
    <div className={`relative ${className}`}>
      {/* Full-size Map */}
      <div className="absolute inset-0 rounded-xl overflow-hidden border border-[#233648]">
        <Map
          defaultCenter={initialCenter}
          defaultZoom={DEFAULT_ZOOM}
          mapId="homeradar-location-picker"
          gestureHandling="greedy"
          disableDefaultUI={true}
          zoomControl={false}
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          className="w-full h-full"
          styles={mapStyles}
        >
          <MapClickHandler onLocationSelect={handleLocationSelect} />
          <MapPanHandler
            selectedLocation={selectedLocation}
            shouldPanRef={shouldPanRef}
          />

          {/* Selected location marker */}
          {selectedLocation && (
            <AdvancedMarker
              position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
              draggable={true}
              onDragEnd={(e) => {
                if (e.latLng) {
                  const lat = e.latLng.lat();
                  const lng = e.latLng.lng();
                  shouldPanRef.current = false; // Don't pan on drag
                  reverseGeocode(lat, lng).then((address) => {
                    setSelectedLocation({ address, lat, lng });
                    onLocationSelect({ address, lat, lng });
                  });
                }
              }}
            >
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-[#137fec] rounded-full border-4 border-white shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing">
                  <span className="material-symbols-outlined text-white text-xl">
                    home
                  </span>
                </div>
                <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-t-[10px] border-l-transparent border-r-transparent border-t-white -mt-1" />
              </div>
            </AdvancedMarker>
          )}
        </Map>
      </div>

      {/* Search Bar Overlay */}
      <div className="absolute top-4 left-4 right-4 z-20 flex justify-center pointer-events-none">
        <PlacesAutocomplete
          onPlaceSelect={handleLocationSelect}
          onClear={handleClear}
          selectedAddress={selectedLocation?.address}
        />
      </div>

      {/* Hint text when no location selected */}
      {!selectedLocation && (
        <div className="absolute bottom-4 left-16 sm:left-4 right-4 z-10 flex justify-center pointer-events-none">
          <div className="bg-[#16212b]/90 backdrop-blur-sm px-4 py-2 rounded-lg border border-[#233648]">
            <p className="text-[#92adc9] text-sm">
              Click on the map or search above to select a location
            </p>
          </div>
        </div>
      )}

      {/* Selected address display */}
      {selectedLocation && (
        <div className="absolute bottom-4 left-16 sm:left-4 right-4 z-20 pointer-events-none flex justify-center">
          <div className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 bg-[#16212b]/95 backdrop-blur-sm rounded-lg border border-[#233648] shadow-xl max-w-lg">
            <span className="material-symbols-outlined text-[#137fec]">
              location_on
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate max-w-[200px] lg:max-w-none">
                {selectedLocation.address}
              </p>
            </div>
            <button
              onClick={handleClear}
              className="text-[#92adc9] hover:text-red-400 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center p-1"
              title="Clear selection"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}

      {/* Custom Zoom Controls */}
      <div className="absolute bottom-24 left-4 sm:left-auto sm:right-4 flex flex-col gap-1 z-10">
        <ZoomButton direction="in" />
        <ZoomButton direction="out" />
      </div>
    </div>
  );
}

/**
 * Zoom button component
 */
function ZoomButton({ direction }: { direction: "in" | "out" }) {
  const map = useMap();

  const handleZoom = () => {
    if (!map) return;
    const currentZoom = map.getZoom() || DEFAULT_ZOOM;
    map.setZoom(direction === "in" ? currentZoom + 1 : currentZoom - 1);
  };

  return (
    <button
      onClick={handleZoom}
      className="size-11 bg-[#16212b] rounded-lg shadow-lg border border-[#233648] flex items-center justify-center text-white hover:bg-[#233648] transition-colors"
    >
      <span className="material-symbols-outlined text-xl">
        {direction === "in" ? "add" : "remove"}
      </span>
    </button>
  );
}


/**
 * Places Autocomplete Search Input
 */
interface PlacesAutocompleteProps {
  onPlaceSelect: (place: SelectedLocation) => void;
  onClear: () => void;
  selectedAddress?: string;
}

function PlacesAutocomplete({
  onPlaceSelect,
  onClear,
  selectedAddress,
}: PlacesAutocompleteProps) {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompletePrediction[]
  >([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const places = useMapsLibrary("places");
  const [autocompleteService, setAutocompleteService] =
    useState<google.maps.places.AutocompleteService | null>(null);
  const [placesService, setPlacesService] =
    useState<google.maps.places.PlacesService | null>(null);

  useEffect(() => {
    if (places) {
      setAutocompleteService(new places.AutocompleteService());
      const div = document.createElement("div");
      setPlacesService(new places.PlacesService(div));
    }
  }, [places]);

  // Sync input with selected address
  useEffect(() => {
    setInputValue(selectedAddress || "");
  }, [selectedAddress]);

  // Fetch suggestions with debounce
  useEffect(() => {
    if (!autocompleteService || !inputValue || inputValue.length < 3) {
      setSuggestions([]);
      return;
    }

    // Don't search if input matches selected address
    if (inputValue === selectedAddress) {
      setSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(() => {
      autocompleteService.getPlacePredictions(
        { input: inputValue, types: ["geocode"] },
        (predictions, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            setSuggestions(predictions);
            setIsOpen(true);
          } else {
            setSuggestions([]);
          }
        }
      );
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [inputValue, autocompleteService, selectedAddress]);

  const handleSelect = (prediction: google.maps.places.AutocompletePrediction) => {
    if (!placesService) return;

    placesService.getDetails(
      {
        placeId: prediction.place_id,
        fields: ["geometry", "formatted_address"],
      },
      (place, status) => {
        if (
          status === google.maps.places.PlacesServiceStatus.OK &&
          place?.geometry?.location
        ) {
          const location: SelectedLocation = {
            address: place.formatted_address || prediction.description,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          };
          setInputValue(location.address);
          onPlaceSelect(location);
          setIsOpen(false);
          inputRef.current?.blur();
        }
      }
    );
  };

  const handleClear = () => {
    setInputValue("");
    setSuggestions([]);
    setIsOpen(false);
    onClear();
    inputRef.current?.focus();
  };

  const handleMyLocation = () => {
    if (!navigator.geolocation) return;

    setIsLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        try {
          const address = await reverseGeocode(lat, lng);
          setInputValue(address);
          onPlaceSelect({ address, lat, lng });
        } catch {
          const address = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
          setInputValue(address);
          onPlaceSelect({ address, lat, lng });
        }

        setIsLoadingLocation(false);
        inputRef.current?.blur();
      },
      () => {
        setIsLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="pointer-events-auto w-full max-w-xl relative">
      <div className="bg-[#16212b] rounded-full shadow-2xl shadow-black/20 border border-[#233648] flex items-center overflow-hidden h-12 transition-all focus-within:ring-2 ring-[#137fec]/30">
        <div className="pl-4 text-[#137fec]">
          <span className="material-symbols-outlined text-xl">search</span>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          placeholder="Search for an address..."
          className="flex-1 h-full bg-transparent border-none focus:ring-0 text-sm px-3 placeholder:text-slate-500 text-white"
        />
        <div className="flex items-center pr-2 gap-1">
          {/* My Location button */}
          <button
            onClick={handleMyLocation}
            disabled={isLoadingLocation}
            className="size-11 flex items-center justify-center rounded-full hover:bg-[#233648] text-slate-400 hover:text-[#137fec] transition-colors disabled:opacity-50"
            title="Use my location"
          >
            <span className={`material-symbols-outlined text-lg ${isLoadingLocation ? "animate-spin" : ""}`}>
              {isLoadingLocation ? "sync" : "my_location"}
            </span>
          </button>
          {/* Clear button */}
          {inputValue && (
            <>
              <div className="w-px h-5 bg-[#233648]" />
              <button
                onClick={handleClear}
                className="size-11 flex items-center justify-center rounded-full hover:bg-[#233648] text-slate-400 hover:text-white transition-colors"
                title="Clear"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Suggestions dropdown */}
      {isOpen && suggestions.length > 0 && (
        <ul className="absolute z-50 w-full mt-2 bg-[#16212b] border border-[#233648] rounded-xl shadow-2xl max-h-60 overflow-auto">
          {suggestions.map((suggestion) => (
            <li
              key={suggestion.place_id}
              onClick={() => handleSelect(suggestion)}
              className="px-4 py-3 min-h-[44px] hover:bg-[#233648] cursor-pointer transition-colors border-b border-[#233648]/50 last:border-b-0"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#92adc9] text-lg">
                  location_on
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm truncate">
                    {suggestion.structured_formatting.main_text}
                  </p>
                  <p className="text-[#92adc9] text-xs truncate">
                    {suggestion.structured_formatting.secondary_text}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Handles map click events
 */
function MapClickHandler({ onLocationSelect }: { onLocationSelect: (location: SelectedLocation) => void }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const listener = map.addListener(
      "click",
      async (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          const address = await reverseGeocode(lat, lng);
          onLocationSelect({ address, lat, lng });
        }
      }
    );

    return () => google.maps.event.removeListener(listener);
  }, [map, onLocationSelect]);

  return null;
}

/**
 * Pans map to selected location and auto-zooms to street level
 */
function MapPanHandler({
  selectedLocation,
  shouldPanRef
}: {
  selectedLocation: SelectedLocation | null;
  shouldPanRef: React.MutableRefObject<boolean>;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !selectedLocation || !shouldPanRef.current) return;

    // Pan to location and auto-zoom to street level
    map.panTo({ lat: selectedLocation.lat, lng: selectedLocation.lng });

    // Animate zoom to street level (17) for better precision
    const currentZoom = map.getZoom() || 12;
    const targetZoom = 17;

    if (currentZoom < targetZoom) {
      // Smooth zoom animation
      let zoom = currentZoom;
      const zoomInterval = setInterval(() => {
        zoom = Math.min(zoom + 1, targetZoom);
        map.setZoom(zoom);
        if (zoom >= targetZoom) {
          clearInterval(zoomInterval);
        }
      }, 150);
    }

    shouldPanRef.current = false; // Reset after panning
  }, [map, selectedLocation, shouldPanRef]);

  return null;
}

/**
 * Reverse geocode coordinates to address
 */
async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const geocoder = new google.maps.Geocoder();
    const response = await geocoder.geocode({ location: { lat, lng } });
    if (response.results?.[0]) {
      return response.results[0].formatted_address;
    }
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  } catch {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }
}

/**
 * Dark map styles
 */
const mapStyles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1a2633" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a2633" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#92adc9" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d4e4f7" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#92adc9" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#1f3a2f" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a3a4a" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1a2633" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#92adc9" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3a4a5a" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1a2633" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#d4e4f7" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2a3a4a" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d4e4f7" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1a26" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4a6a8a" }] },
];
