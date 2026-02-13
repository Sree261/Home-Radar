"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import type { Priority, PreferenceInput, PropertyAnalysisResponse, AmenityCategory, PreferenceCardData } from "@/types";
import { MapProvider } from "@/components/providers";
import { LocationPicker, ResultsMap, type SelectedLocation } from "@/components/map";
import { LoadingScreen, PresetBundles, CategoryBrowser, ReviewsPresetFilter, ResultsPanel, ResultsSheet, ConfigSheet } from "@/components/analysis";
import { analysisApi, categoriesApi } from "@/lib/api";
import { saveProperty, isPropertySaved } from "@/lib/api/savedProperties";
import { getAmenityStyle, colorClasses } from "@/lib/amenityConfig";
import { usePreferencesStore, usePreferencesHydration, usePreferencesAutoSave } from "@/stores/preferencesStore";
import type { PresetBundle } from "@/lib/presetBundles";

// Wrapper to match expected return shape
const getAmenityConfig = (type: string) => {
  const style = getAmenityStyle(type);
  return { icon: style.icon, color: style.tailwindColor };
};

type ViewMode = "select" | "results";

export default function AnalyzePage() {
  const [selectedLocation, setSelectedLocation] = useState<SelectedLocation | null>(null);

  // Preferences from store
  const preferences = usePreferencesStore((state) => state.preferences);
  const setPreferences = usePreferencesStore((state) => state.setPreferences);
  const storeUpdatePreference = usePreferencesStore((state) => state.updatePreference);
  const storeAddPreference = usePreferencesStore((state) => state.addPreference);
  const storeRemovePreference = usePreferencesStore((state) => state.removePreference);
  const isLoadingPrefs = usePreferencesStore((state) => state.isLoading);
  const prefsError = usePreferencesStore((state) => state.error);

  // Hydrate preferences from backend/localStorage
  const prefsHydrated = usePreferencesHydration();

  // Enable auto-save (debounced 1.5s)
  const { isSaving } = usePreferencesAutoSave(1500);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState("Initializing...");
  const [analysisResult, setAnalysisResult] = useState<PropertyAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("select");
  const [availableCategories, setAvailableCategories] = useState<AmenityCategory[]>([]);
  const [includeTravelTimes, setIncludeTravelTimes] = useState(false);
  const [visibleCategories, setVisibleCategories] = useState<Set<string>>(new Set());

  // Save property state
  const [isSavingProperty, setIsSavingProperty] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Tab state for Search vs Browse
  const [discoveryTab, setDiscoveryTab] = useState<"search" | "browse">("search");

  // Pending preset confirmation state
  const [pendingPreset, setPendingPreset] = useState<PresetBundle | null>(null);

  // Cross-interaction state for map and panel synchronization
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [highlightedCategory, setHighlightedCategory] = useState<string | null>(null);

  // Refs for auto-scroll
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeAmenitiesRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const presetsRef = useRef<HTMLDivElement>(null);

  // Fetch available categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categories = await categoriesApi.getDefaults();
        setAvailableCategories(categories);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // Auto-focus search input when switching to Search tab
  useEffect(() => {
    if (discoveryTab === "search" && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [discoveryTab]);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-scroll to confirmation when preset is selected (mobile only)
  useEffect(() => {
    if (pendingPreset && confirmationRef.current) {
      // Only scroll on mobile viewports
      const isMobile = window.innerWidth < 640;
      if (isMobile) {
        setTimeout(() => {
          confirmationRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 100);
      }
    }
  }, [pendingPreset]);

  // Reset scroll position to top on mount (mobile ConfigSheet should show presets first)
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, []);

  // Filter categories based on search
  const filteredCategories = availableCategories.filter(
    (cat) =>
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !preferences.some((p) => p.amenityType.toLowerCase() === cat.name.toLowerCase())
  );

  const updatePreference = useCallback((amenityType: string, updates: Partial<PreferenceCardData>) => {
    storeUpdatePreference(amenityType, updates);
  }, [storeUpdatePreference]);

  const removePreference = useCallback((amenityType: string) => {
    storeRemovePreference(amenityType);
  }, [storeRemovePreference]);

  const addPreference = useCallback((category: AmenityCategory) => {
    const newPref: PreferenceCardData = {
      amenityType: category.name,
      displayName: category.name,
      description: category.description || "",
      icon: getAmenityConfig(category.name).icon,
      iconColor: getAmenityConfig(category.name).color,
      priority: "IMPORTANT",
      maxDistance: 3000,
      minRating: 4.0,
    };
    storeAddPreference(newPref);
    setSearchQuery("");
    setShowSuggestions(false);
  }, [storeAddPreference]);

  // Handler for adding amenity by type string (from CategoryBrowser)
  const addPreferenceByType = useCallback((amenityType: string) => {
    const newPref: PreferenceCardData = {
      amenityType: amenityType,
      displayName: amenityType.replace(/_/g, " "),
      description: "",
      icon: getAmenityConfig(amenityType).icon,
      iconColor: getAmenityConfig(amenityType).color,
      priority: "IMPORTANT",
      maxDistance: 3000,
      minRating: 4.0,
    };
    storeAddPreference(newPref);
  }, [storeAddPreference]);

  // Handler for preset bundle selection
  const handlePresetSelect = useCallback((bundle: PresetBundle) => {
    // If there are existing preferences, show inline confirmation
    if (preferences.length > 0) {
      setPendingPreset(bundle);
      return;
    }
    // No existing preferences, apply directly
    applyPreset(bundle);
  }, [preferences.length]);

  // Apply preset (called directly or after confirmation)
  const applyPreset = useCallback((bundle: PresetBundle) => {
    const newPreferences: PreferenceCardData[] = bundle.amenities.map((entry) => ({
      amenityType: entry.amenityType,
      displayName: entry.amenityType.replace(/_/g, " "),
      description: "",
      icon: getAmenityConfig(entry.amenityType).icon,
      iconColor: getAmenityConfig(entry.amenityType).color,
      priority: entry.priority,
      maxDistance: entry.maxDistance,
      minRating: entry.minRating,
      minReviews: entry.minReviews,
    }));

    setPreferences(newPreferences);
    setPendingPreset(null);

    // Auto-scroll to Active Amenities section after preset applies
    setTimeout(() => {
      activeAmenitiesRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }, [setPreferences]);

  // Cancel pending preset
  const cancelPendingPreset = useCallback(() => {
    setPendingPreset(null);

    // Scroll back to presets on mobile
    const isMobile = window.innerWidth < 640;
    if (isMobile) {
      setTimeout(() => {
        presetsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }, []);

  const handleAnalyze = async () => {
    if (!selectedLocation) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisStatus("Initializing search...");
    setError(null);

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev < 30) {
          setAnalysisStatus("Searching for amenities...");
          return prev + 5;
        } else if (prev < 60) {
          setAnalysisStatus("Calculating distances...");
          return prev + 3;
        } else if (prev < 85) {
          setAnalysisStatus("Analyzing property values...");
          return prev + 2;
        }
        return prev;
      });
    }, 300);

    try {
      const result = await analysisApi.analyze({
        address: selectedLocation.address,
        includeTravelTimes,
        preferences: preferences.map((p) => ({
          amenityType: p.amenityType,
          priority: p.priority,
          maxDistance: p.maxDistance,
          minRating: p.minRating,
          minReviews: p.minReviews,
        })),
      });

      clearInterval(progressInterval);
      setAnalysisProgress(100);
      setAnalysisStatus("Complete!");

      // Small delay to show 100%
      await new Promise(resolve => setTimeout(resolve, 500));

      setAnalysisResult(result);
      setViewMode("results");

      // Check if property is already saved
      if (result.address) {
        try {
          const saved = await isPropertySaved(result.address);
          setIsSaved(saved);
        } catch (err) {
          console.error("Failed to check if property is saved:", err);
        }
      }
    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCancelAnalysis = () => {
    setIsAnalyzing(false);
    setAnalysisProgress(0);
  };

  const handleBackToSelect = () => {
    setViewMode("select");
    setAnalysisResult(null);
    setIsSaved(false);
    setSaveError(null);
    setVisibleCategories(new Set());
    setSelectedPlaceId(null);
    setHighlightedCategory(null);
  };

  const toggleCategory = (category: string) => {
    setVisibleCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handlePlaceSelect = useCallback((placeId: string) => {
    setSelectedPlaceId(placeId);
    // Auto-clear after 3 seconds so the highlight isn't permanent
    setTimeout(() => setSelectedPlaceId(null), 3000);
  }, []);

  const handleMarkerCategoryHighlight = useCallback((category: string) => {
    setHighlightedCategory(category);
    // Auto-clear after 3 seconds
    setTimeout(() => setHighlightedCategory(null), 3000);
  }, []);

  const handleSaveProperty = async () => {
    if (!analysisResult) return;

    setIsSavingProperty(true);
    setSaveError(null);

    try {
      await saveProperty({
        address: analysisResult.address,
        latitude: analysisResult.coordinates.lat,
        longitude: analysisResult.coordinates.lon,
        overallScore: analysisResult.overallScore,
        hasDealbreakers: analysisResult.hasDealbreakers,
        dealbreakers: analysisResult.dealbreakers,
        scoreBreakdown: analysisResult.scoreBreakdown,
        amenitiesByCategory: analysisResult.amenitiesByCategory,
        analyzedAt: new Date().toISOString(),
      });

      setIsSaved(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save property";
      setSaveError(errorMessage);

      // Show error for 3 seconds
      setTimeout(() => setSaveError(null), 3000);
    } finally {
      setIsSavingProperty(false);
    }
  };

  const priorityLabels: Record<Priority, string> = {
    MUST_HAVE: "Must Have",
    IMPORTANT: "Important",
    NICE_TO_HAVE: "Nice",
  };

  // Convert meters to miles for display
  const metersToMiles = (meters: number) => (meters / 1609.34).toFixed(1);
  const milesToMeters = (miles: number) => Math.round(miles * 1609.34);

  // Show full-screen loading
  if (isAnalyzing) {
    return (
      <LoadingScreen
        onCancel={handleCancelAnalysis}
        progress={analysisProgress}
        status={analysisStatus}
      />
    );
  }

  return (
    <MapProvider>
      <div className="flex flex-col h-full overflow-x-hidden">
        {/* Header */}
        <header className="h-auto py-3 lg:h-16 flex-shrink-0 border-b border-[#233648] bg-[#111a22] z-30 px-4 lg:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 lg:gap-0">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              {viewMode === "select" ? "Search Configuration" : "Analysis Results"}
            </h1>
            <p className="text-xs text-[#92adc9]">
              {viewMode === "select"
                ? "Refine your search parameters."
                : "Review your location analysis below."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {viewMode === "results" && (
              <>
                <button
                  onClick={handleBackToSelect}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#233648] hover:bg-[#233648] text-sm font-medium transition-colors min-h-[44px]"
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                  Back<span className="hidden sm:inline"> to Search</span>
                </button>
                {isSaved ? (
                  <a
                    href="/history"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-medium transition-colors hover:bg-green-500/30 min-h-[44px]"
                  >
                    <span className="material-symbols-outlined text-[20px] fill-1">check_circle</span>
                    View Saved
                  </a>
                ) : (
                  <button
                    onClick={handleSaveProperty}
                    disabled={isSavingProperty}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#233648] hover:bg-[#233648] text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                  >
                    {isSavingProperty ? (
                      <>
                        <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-pink-500 text-[20px] fill-1">favorite</span>
                        Save Property
                      </>
                    )}
                  </button>
                )}
              </>
            )}
            {viewMode === "select" && (
              <>
                <button
                  onClick={handleAnalyze}
                  disabled={!selectedLocation || preferences.length === 0}
                  className="hidden lg:flex items-center gap-2 px-4 lg:px-6 py-2 rounded-lg bg-[#137fec] hover:bg-[#137fec]/90 text-white text-xs lg:text-sm font-bold shadow-lg shadow-[#137fec]/20 transition-all hover:translate-y-[-1px] disabled:opacity-50 disabled:cursor-not-allowed w-full lg:w-auto justify-center"
                >
                  <span className="material-symbols-outlined text-[18px] lg:text-[20px]">radar</span>
                  Analyze Location
                </button>
              </>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex flex-col-reverse lg:flex-row flex-1 overflow-hidden">
          {/* Left Panel - Preferences (Desktop Only) */}
          <div className={`hidden lg:flex w-full lg:w-[420px] lg:max-w-[420px] lg:border-r border-t lg:border-t-0 border-[#233648] flex-col bg-[#111a22] z-10 shadow-xl lg:flex-none flex-1 overflow-hidden ${viewMode === 'results' ? 'lg:flex' : 'flex'}`}>
            {viewMode === "select" ? (
              <>
                {/* Scrollable Container for Select Mode */}
                <div ref={scrollContainerRef} className="flex-1 overflow-y-auto pb-24 lg:pb-0">
                  {/* Preset Bundles Section */}
                  <div ref={presetsRef} className="p-5 pb-20 lg:pb-5 border-b border-[#233648] relative">
                    <PresetBundles
                      onSelectPreset={handlePresetSelect}
                      disabled={!!pendingPreset}
                      selectedBundleId={pendingPreset?.id}
                    />

                    {/* Inline Confirmation UI */}
                    {pendingPreset && (
                      <div ref={confirmationRef} className="mt-4 p-4 rounded-xl bg-[#137fec]/10 border-2 border-[#137fec] animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="flex items-start gap-3 mb-3">
                          <span className="material-symbols-outlined text-2xl text-[#137fec] flex-shrink-0">check_circle</span>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-white mb-1">
                              Apply "{pendingPreset.name}" preset?
                            </p>
                            <p className="text-xs text-[#92adc9]">
                              This will replace your {preferences.length} current {preferences.length === 1 ? 'amenity' : 'amenities'}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => applyPreset(pendingPreset)}
                            className="flex-1 py-3 px-4 rounded-lg bg-[#137fec] hover:bg-[#137fec]/90 text-white text-sm font-bold transition-colors min-h-[44px] flex items-center justify-center gap-2"
                          >
                            <span className="material-symbols-outlined text-lg">check</span>
                            Apply Preset
                          </button>
                          <button
                            onClick={cancelPendingPreset}
                            className="flex-1 py-3 px-4 rounded-lg border border-[#233648] hover:bg-[#233648] text-white text-sm font-medium transition-colors min-h-[44px]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Sticky Discovery Tabs */}
                  <div className="sticky top-0 z-20 bg-[#111a22] p-5 pb-0 border-b border-[#233648]">
                    <div className="flex gap-1 p-1 mb-4 rounded-lg bg-[#0f1721]">
                      <button
                        onClick={() => setDiscoveryTab("search")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-xs font-medium transition-all min-h-[44px] ${discoveryTab === "search"
                          ? "bg-[#137fec] text-white shadow-sm"
                          : "text-[#92adc9] hover:bg-[#233648] hover:text-white"
                          }`}
                      >
                        <span className="material-symbols-outlined text-sm">search</span>
                        Search
                      </button>
                      <button
                        onClick={() => setDiscoveryTab("browse")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-xs font-medium transition-all min-h-[44px] ${discoveryTab === "browse"
                          ? "bg-[#137fec] text-white shadow-sm"
                          : "text-[#92adc9] hover:bg-[#233648] hover:text-white"
                          }`}
                      >
                        <span className="material-symbols-outlined text-sm">category</span>
                        Browse
                      </button>
                    </div>
                  </div>

                  {/* Discovery Tab Content */}
                  <div className="p-5 border-b border-[#233648]">
                    {discoveryTab === "search" ? (
                      <div className="relative" ref={searchRef}>
                        <div className="relative flex w-full items-center rounded-lg bg-[#1c2936] border border-transparent focus-within:border-[#137fec] transition-all">
                          <div className="pl-3 text-[#5f748a]">
                            <span className="material-symbols-outlined text-xl">search</span>
                          </div>
                          <input
                            ref={searchInputRef}
                            className="w-full h-10 bg-transparent border-none focus:ring-0 text-sm px-3 placeholder:text-[#5f748a] text-white"
                            placeholder="Type amenity name (e.g. Gym)..."
                            value={searchQuery}
                            onChange={(e) => {
                              setSearchQuery(e.target.value);
                              setShowSuggestions(true);
                            }}
                            onFocus={() => setShowSuggestions(true)}
                          />
                          {searchQuery && (
                            <button
                              onClick={() => setSearchQuery("")}
                              className="pr-2 text-[#5f748a] hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
                            >
                              <span className="material-symbols-outlined text-xl">close</span>
                            </button>
                          )}
                        </div>

                        {/* Search suggestions dropdown */}
                        {showSuggestions && searchQuery && filteredCategories.length > 0 && (
                          <ul className="absolute z-50 w-full mt-1 bg-[#1c2936] border border-[#233648] rounded-lg shadow-xl max-h-48 overflow-auto">
                            {filteredCategories.slice(0, 8).map((cat) => {
                              const config = getAmenityConfig(cat.name);
                              return (
                                <li
                                  key={cat.id}
                                  onClick={() => addPreference(cat)}
                                  className="px-3 py-3 min-h-[44px] hover:bg-[#233648] cursor-pointer transition-colors flex items-center gap-3"
                                >
                                  <div className={`p-1.5 rounded ${colorClasses[config.color]}`}>
                                    <span className="material-symbols-outlined text-sm">{config.icon}</span>
                                  </div>
                                  <span className="text-sm text-white">{cat.name}</span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    ) : (
                      <CategoryBrowser
                        onSelectAmenity={addPreferenceByType}
                        onRemoveAmenity={removePreference}
                        selectedAmenities={preferences.map((p) => p.amenityType)}
                      />
                    )}
                  </div>

                  {/* Active Amenities Section in Select Mode */}
                  <div ref={activeAmenitiesRef} className="p-5 space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-[#92adc9]">
                        Active Amenities ({preferences.length})
                      </h3>
                      <button
                        onClick={() => setPreferences([])}
                        className="text-xs text-[#137fec] hover:underline min-h-[44px] flex items-center px-2"
                      >
                        Reset All
                      </button>
                    </div>

                    {preferences.length === 0 ? (
                      <div className="text-center py-8 text-[#92adc9]">
                        <span className="material-symbols-outlined text-4xl mb-2 block opacity-50">
                          filter_list_off
                        </span>
                        <p className="text-sm">No filters added yet</p>
                        <p className="text-xs mt-1">Search above to add amenities</p>
                      </div>
                    ) : (
                      preferences.map((pref) => {
                        const config = getAmenityConfig(pref.amenityType);
                        return (
                          <div
                            key={pref.amenityType}
                            className="rounded-xl border border-[#233648] bg-[#16212b] p-4 shadow-sm hover:border-[#137fec]/30 transition-all"
                          >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${colorClasses[config.color]}`}>
                                  <span className="material-symbols-outlined text-lg">{config.icon}</span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-base leading-tight">{pref.displayName}</h4>
                                  <p className="text-[10px] text-[#92adc9] capitalize">{pref.amenityType.replace(/_/g, " ")}</p>
                                </div>
                              </div>
                              <button
                                onClick={() => removePreference(pref.amenityType)}
                                className="text-slate-400 hover:text-red-500 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center opacity-100 sm:opacity-100"
                              >
                                <span className="material-symbols-outlined text-lg">close</span>
                              </button>
                            </div>

                            {/* Priority Selector */}
                            <div className="mb-3">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                                Priority
                              </label>
                              <div className="grid grid-cols-3 bg-[#0f1721] rounded-lg p-1 gap-1">
                                {(["MUST_HAVE", "IMPORTANT", "NICE_TO_HAVE"] as Priority[]).map((p) => (
                                  <button
                                    key={p}
                                    onClick={() => updatePreference(pref.amenityType, { priority: p })}
                                    className={`text-[10px] py-1.5 rounded font-medium transition-colors min-h-[44px] ${pref.priority === p
                                      ? p === "MUST_HAVE"
                                        ? "bg-[#137fec] text-white font-bold shadow-sm"
                                        : "bg-slate-700 text-white font-bold shadow-sm"
                                      : "hover:bg-white/5 text-slate-400"
                                      }`}
                                  >
                                    {priorityLabels[p]}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Distance Slider */}
                            <div className="space-y-3">
                              <div className="space-y-2">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-medium text-slate-300">Max Distance</span>
                                  <span className="font-bold text-white">
                                    {metersToMiles(pref.maxDistance)}{" "}
                                    <span className="text-[10px] font-normal text-slate-500">mi</span>
                                  </span>
                                </div>
                                <input
                                  type="range"
                                  min="0.1"
                                  max="20"
                                  step="0.1"
                                  value={parseFloat(metersToMiles(pref.maxDistance))}
                                  onChange={(e) =>
                                    updatePreference(pref.amenityType, {
                                      maxDistance: milesToMeters(parseFloat(e.target.value)),
                                    })
                                  }
                                  className="w-full"
                                />
                              </div>

                              {/* Rating & Reviews */}
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="text-[10px] font-medium text-[#92adc9] block mb-1">
                                    Min Rating
                                  </label>
                                  <div className="flex items-center px-2 py-1.5 rounded bg-[#101922] border border-[#233648] min-h-[44px]">
                                    <span className="material-symbols-outlined text-yellow-500 text-sm mr-1.5">
                                      star
                                    </span>
                                    <input
                                      type="number"
                                      min="1"
                                      max="5"
                                      step="0.1"
                                      value={pref.minRating || ""}
                                      onChange={(e) =>
                                        updatePreference(pref.amenityType, {
                                          minRating: e.target.value ? parseFloat(e.target.value) : undefined,
                                        })
                                      }
                                      className="w-full bg-transparent border-none p-0 text-xs font-bold focus:ring-0"
                                      placeholder="Any"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="text-[10px] font-medium text-[#92adc9] block mb-1">
                                    Reviews
                                  </label>
                                  <ReviewsPresetFilter
                                    value={pref.minReviews}
                                    onChange={(value) =>
                                      updatePreference(pref.amenityType, {
                                        minReviews: value,
                                      })
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </>
            ) : (
              <ResultsPanel
                result={analysisResult}
                visibleCategories={visibleCategories}
                onToggleCategory={toggleCategory}
                onPlaceClick={handlePlaceSelect}
                highlightedCategory={highlightedCategory}
              />
            )}
          </div>

          {/* Right Panel - Map */}
          <div className={`flex-1 relative bg-[#0d141c] overflow-hidden flex flex-col ${viewMode === 'results'
            ? 'h-full min-h-0'
            : 'min-h-[40vh] h-[40vh] lg:h-auto'
            }`}>
            {/* Error Display */}
            {error && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg">
                {error}
                <button onClick={() => setError(null)} className="ml-3 hover:text-red-200">
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            )}

            {/* Save Success/Error Notifications */}
            {saveError && (
              <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg">
                {saveError}
              </div>
            )}

            {viewMode === "select" ? (
              <div className="flex-1 p-4">
                <LocationPicker
                  onLocationSelect={setSelectedLocation}
                  initialLocation={selectedLocation}
                  className="h-full flex flex-col"
                />
              </div>
            ) : (
              analysisResult && (
                <div className="flex-1 p-2 sm:p-4">
                  <ResultsMap
                    result={analysisResult}
                    className="h-full"
                    visibleCategories={visibleCategories}
                    onToggleCategory={toggleCategory}
                    selectedPlaceId={selectedPlaceId}
                    onMarkerClick={handleMarkerCategoryHighlight}
                  />
                </div>
              )
            )}
          </div>

        </div>

        {/* Mobile Results Sheet - Placed outside flex container to ensure fixed positioning works */}
        {viewMode === "results" && (
          <div className="lg:hidden">
            <ResultsSheet
              result={analysisResult}
              visibleCategories={visibleCategories}
              onToggleCategory={toggleCategory}
              onPlaceClick={handlePlaceSelect}
              highlightedCategory={highlightedCategory}
            />
          </div>
        )}

        {/* Mobile Config Sheet - Placed outside flex container to ensure fixed positioning works */}
        {viewMode === "select" && (
          <div className="lg:hidden">
            <ConfigSheet>
              <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
                {/* Preset Bundles Section */}
                <div ref={presetsRef} className="p-5 pb-20 lg:pb-5 border-b border-[#233648] relative">
                  <PresetBundles
                    onSelectPreset={handlePresetSelect}
                    disabled={!!pendingPreset}
                    selectedBundleId={pendingPreset?.id}
                  />

                  {/* Inline Confirmation UI */}
                  {pendingPreset && (
                    <div ref={confirmationRef} className="mt-4 p-4 rounded-xl bg-[#137fec]/10 border-2 border-[#137fec] animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="flex items-start gap-3 mb-3">
                        <span className="material-symbols-outlined text-2xl text-[#137fec] flex-shrink-0">check_circle</span>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-white mb-1">
                            Apply "{pendingPreset.name}" preset?
                          </p>
                          <p className="text-xs text-[#92adc9]">
                            This will replace your {preferences.length} current {preferences.length === 1 ? 'amenity' : 'amenities'}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => applyPreset(pendingPreset)}
                          className="flex-1 py-3 px-4 rounded-lg bg-[#137fec] hover:bg-[#137fec]/90 text-white text-sm font-bold transition-colors min-h-[44px] flex items-center justify-center gap-2"
                        >
                          <span className="material-symbols-outlined text-lg">check</span>
                          Apply Preset
                        </button>
                        <button
                          onClick={cancelPendingPreset}
                          className="flex-1 py-3 px-4 rounded-lg border border-[#233648] hover:bg-[#233648] text-white text-sm font-medium transition-colors min-h-[44px]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sticky Discovery Tabs */}
                <div className="sticky top-0 z-20 bg-[#111a22] p-5 pb-0 border-b border-[#233648]">
                  <div className="flex gap-1 p-1 mb-4 rounded-lg bg-[#0f1721]">
                    <button
                      onClick={() => setDiscoveryTab("search")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-xs font-medium transition-all min-h-[44px] ${discoveryTab === "search"
                        ? "bg-[#137fec] text-white shadow-sm"
                        : "text-[#92adc9] hover:bg-[#233648] hover:text-white"
                        }`}
                    >
                      <span className="material-symbols-outlined text-sm">search</span>
                      Search
                    </button>
                    <button
                      onClick={() => setDiscoveryTab("browse")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-xs font-medium transition-all min-h-[44px] ${discoveryTab === "browse"
                        ? "bg-[#137fec] text-white shadow-sm"
                        : "text-[#92adc9] hover:bg-[#233648] hover:text-white"
                        }`}
                    >
                      <span className="material-symbols-outlined text-sm">category</span>
                      Browse
                    </button>
                  </div>
                </div>

                {/* Discovery Tab Content */}
                <div className="p-5 border-b border-[#233648]">
                  {discoveryTab === "search" ? (
                    <div className="relative" ref={searchRef}>
                      <div className="relative flex w-full items-center rounded-lg bg-[#1c2936] border border-transparent focus-within:border-[#137fec] transition-all">
                        <div className="pl-3 text-[#5f748a]">
                          <span className="material-symbols-outlined text-xl">search</span>
                        </div>
                        <input
                          ref={searchInputRef}
                          className="w-full h-10 bg-transparent border-none focus:ring-0 text-sm px-3 placeholder:text-[#5f748a] text-white"
                          placeholder="Type amenity name (e.g. Gym)..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setShowSuggestions(true);
                          }}
                          onFocus={() => setShowSuggestions(true)}
                        />
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery("")}
                            className="pr-2 text-[#5f748a] hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
                          >
                            <span className="material-symbols-outlined text-xl">close</span>
                          </button>
                        )}
                      </div>

                      {/* Search suggestions dropdown */}
                      {showSuggestions && searchQuery && filteredCategories.length > 0 && (
                        <ul className="absolute z-50 w-full mt-1 bg-[#1c2936] border border-[#233648] rounded-lg shadow-xl max-h-48 overflow-auto">
                          {filteredCategories.slice(0, 8).map((cat) => {
                            const config = getAmenityConfig(cat.name);
                            return (
                              <li
                                key={cat.id}
                                onClick={() => addPreference(cat)}
                                className="px-3 py-3 min-h-[44px] hover:bg-[#233648] cursor-pointer transition-colors flex items-center gap-3"
                              >
                                <div className={`p-1.5 rounded ${colorClasses[config.color]}`}>
                                  <span className="material-symbols-outlined text-sm">{config.icon}</span>
                                </div>
                                <span className="text-sm text-white">{cat.name}</span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <CategoryBrowser
                      onSelectAmenity={addPreferenceByType}
                      onRemoveAmenity={removePreference}
                      selectedAmenities={preferences.map((p) => p.amenityType)}
                    />
                  )}
                </div>

                {/* Active Amenities Section in Select Mode */}
                <div ref={activeAmenitiesRef} className="p-5 space-y-3 pb-24">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#92adc9]">
                      Active Amenities ({preferences.length})
                    </h3>
                    <button
                      onClick={() => setPreferences([])}
                      className="text-xs text-[#137fec] hover:underline min-h-[44px] flex items-center px-2"
                    >
                      Reset All
                    </button>
                  </div>

                  {preferences.length === 0 ? (
                    <div className="text-center py-8 text-[#92adc9]">
                      <span className="material-symbols-outlined text-4xl mb-2 block opacity-50">
                        filter_list_off
                      </span>
                      <p className="text-sm">No filters added yet</p>
                      <p className="text-xs mt-1">Search above to add amenities</p>
                    </div>
                  ) : (
                    preferences.map((pref) => {
                      const config = getAmenityConfig(pref.amenityType);
                      return (
                        <div
                          key={pref.amenityType}
                          className="rounded-xl border border-[#233648] bg-[#16212b] p-4 shadow-sm hover:border-[#137fec]/30 transition-all"
                        >
                          {/* Preference card content - abbreviated for brevity, keeping same structure as desktop */}
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${colorClasses[config.color]}`}>
                                <span className="material-symbols-outlined text-lg">{config.icon}</span>
                              </div>
                              <div>
                                <h4 className="font-bold text-base leading-tight">{pref.displayName}</h4>
                                <p className="text-[10px] text-[#92adc9] capitalize">{pref.amenityType.replace(/_/g, " ")}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => removePreference(pref.amenityType)}
                              className="text-slate-400 hover:text-red-500 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                            >
                              <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                          </div>

                          {/* Priority Selector */}
                          <div className="mb-3">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                              Priority
                            </label>
                            <div className="grid grid-cols-3 bg-[#0f1721] rounded-lg p-1 gap-1">
                              {(["MUST_HAVE", "IMPORTANT", "NICE_TO_HAVE"] as Priority[]).map((p) => (
                                <button
                                  key={p}
                                  onClick={() => updatePreference(pref.amenityType, { priority: p })}
                                  className={`text-[10px] py-1.5 rounded font-medium transition-colors min-h-[44px] ${pref.priority === p
                                    ? p === "MUST_HAVE"
                                      ? "bg-[#137fec] text-white font-bold shadow-sm"
                                      : "bg-slate-700 text-white font-bold shadow-sm"
                                    : "hover:bg-white/5 text-slate-400"
                                    }`}
                                >
                                  {priorityLabels[p]}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Distance Slider */}
                          <div className="space-y-3">
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-medium text-slate-300">Max Distance</span>
                                <span className="font-bold text-white">
                                  {metersToMiles(pref.maxDistance)}{" "}
                                  <span className="text-[10px] font-normal text-slate-500">mi</span>
                                </span>
                              </div>
                              <input
                                type="range"
                                min="0.1"
                                max="20"
                                step="0.1"
                                value={parseFloat(metersToMiles(pref.maxDistance))}
                                onChange={(e) =>
                                  updatePreference(pref.amenityType, {
                                    maxDistance: milesToMeters(parseFloat(e.target.value)),
                                  })
                                }
                                className="w-full"
                              />
                            </div>

                            {/* Rating & Reviews */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-[10px] font-medium text-[#92adc9] block mb-1">
                                  Min Rating
                                </label>
                                <div className="flex items-center px-2 py-1.5 rounded bg-[#101922] border border-[#233648] min-h-[44px]">
                                  <span className="material-symbols-outlined text-yellow-500 text-sm mr-1.5">
                                    star
                                  </span>
                                  <input
                                    type="number"
                                    min="1"
                                    max="5"
                                    step="0.1"
                                    value={pref.minRating || ""}
                                    onChange={(e) =>
                                      updatePreference(pref.amenityType, {
                                        minRating: e.target.value ? parseFloat(e.target.value) : undefined,
                                      })
                                    }
                                    className="w-full bg-transparent border-none p-0 text-xs font-bold focus:ring-0"
                                    placeholder="Any"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-[10px] font-medium text-[#92adc9] block mb-1">
                                  Reviews
                                </label>
                                <ReviewsPresetFilter
                                  value={pref.minReviews}
                                  onChange={(value) =>
                                    updatePreference(pref.amenityType, {
                                      minReviews: value,
                                    })
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </ConfigSheet>
          </div>
        )}

        {/* Mobile Sticky Footer for Analysis */}
        {viewMode === "select" && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#111a22] border-t border-[#233648] lg:hidden z-50">
            <button
              onClick={handleAnalyze}
              disabled={!selectedLocation || preferences.length === 0}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#137fec] hover:bg-[#137fec]/90 text-white font-bold shadow-lg shadow-[#137fec]/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[20px]">radar</span>
              Analyze Location
            </button>
          </div>
        )}
      </div>
    </MapProvider>
  );
}


