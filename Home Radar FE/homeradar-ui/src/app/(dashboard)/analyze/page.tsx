"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import type { Priority, PreferenceInput, PropertyAnalysisResponse, AmenityCategory } from "@/types";
import { MapProvider } from "@/components/providers";
import { LocationPicker, ResultsMap, type SelectedLocation } from "@/components/map";
import { LoadingScreen } from "@/components/analysis";
import { analysisApi, categoriesApi } from "@/lib/api";
import { getAmenityStyle, colorClasses } from "@/lib/amenityConfig";

// Wrapper to match expected return shape
const getAmenityConfig = (type: string) => {
  const style = getAmenityStyle(type);
  return { icon: style.icon, color: style.tailwindColor };
};

interface PreferenceCard extends PreferenceInput {
  id: string;
  displayName: string;
}

type ViewMode = "select" | "results";

export default function AnalyzePage() {
  const [selectedLocation, setSelectedLocation] = useState<SelectedLocation | null>(null);
  const [preferences, setPreferences] = useState<PreferenceCard[]>([
    {
      id: "1",
      amenityType: "supermarket",
      displayName: "Grocery Store",
      priority: "MUST_HAVE",
      maxDistance: 2400,
      minRating: 4.5,
      minReviews: 100,
    },
    {
      id: "2",
      amenityType: "gym",
      displayName: "Fitness Center",
      priority: "IMPORTANT",
      maxDistance: 8000,
      minRating: 4.0,
      minReviews: 50,
    },
    {
      id: "3",
      amenityType: "school",
      displayName: "Primary School",
      priority: "MUST_HAVE",
      maxDistance: 4800,
      minRating: 3.8,
      minReviews: 10,
    },
  ]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState("Initializing...");
  const [analysisResult, setAnalysisResult] = useState<PropertyAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("select");
  const [availableCategories, setAvailableCategories] = useState<AmenityCategory[]>([]);
  const [includeTravelTimes, setIncludeTravelTimes] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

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

  // Filter categories based on search
  const filteredCategories = availableCategories.filter(
    (cat) =>
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !preferences.some((p) => p.amenityType.toLowerCase() === cat.name.toLowerCase())
  );

  const updatePreference = (id: string, updates: Partial<PreferenceCard>) => {
    setPreferences((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const removePreference = (id: string) => {
    setPreferences((prev) => prev.filter((p) => p.id !== id));
  };

  const addPreference = (category: AmenityCategory) => {
    const newPref: PreferenceCard = {
      id: Date.now().toString(),
      amenityType: category.name,
      displayName: category.name,
      priority: "IMPORTANT",
      maxDistance: 3000,
      minRating: 4.0,
    };
    setPreferences((prev) => [...prev, newPref]);
    setSearchQuery("");
    setShowSuggestions(false);
  };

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
      {/* Header */}
      <header className="h-16 flex-shrink-0 border-b border-[#233648] bg-[#111a22] z-30 px-6 flex items-center justify-between">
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
        <div className="flex gap-3">
          {viewMode === "results" && (
            <>
              <button
                onClick={handleBackToSelect}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#233648] hover:bg-[#233648] text-sm font-medium transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                Back to Search
              </button>
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#233648] hover:bg-[#233648] text-sm font-medium transition-colors">
                <span className="material-symbols-outlined text-pink-500 text-[20px] fill-1">favorite</span>
                Save to Favorites
              </button>
            </>
          )}
          {viewMode === "select" && (
            <>
              <button
                onClick={handleAnalyze}
                disabled={!selectedLocation || preferences.length === 0}
                className="flex items-center gap-2 px-6 py-2 rounded-lg bg-[#137fec] hover:bg-[#137fec]/90 text-white text-sm font-bold shadow-lg shadow-[#137fec]/20 transition-all hover:translate-y-[-1px] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[20px]">radar</span>
                Analyze Location
              </button>
            </>
          )}
        </div>
      </header>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Preferences */}
        <div className="w-full max-w-[420px] border-r border-[#233648] flex flex-col bg-[#111a22] z-10 shadow-xl">
          {viewMode === "select" ? (
            <>
              {/* Add Amenities Search */}
              <div className="p-5 border-b border-[#233648]">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#92adc9] mb-3">
                  Add Amenities
                </h3>
                <div className="relative" ref={searchRef}>
                  <div className="relative flex w-full items-center rounded-lg bg-[#1c2936] border border-transparent focus-within:border-[#137fec] transition-all">
                    <div className="pl-3 text-[#5f748a]">
                      <span className="material-symbols-outlined text-xl">search</span>
                    </div>
                    <input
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
                        className="pr-2 text-[#5f748a] hover:text-white"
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
                            className="px-3 py-2 hover:bg-[#233648] cursor-pointer transition-colors flex items-center gap-3"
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
              </div>

              {/* Active Filters - Scrollable */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#92adc9]">
                    Active Amenities ({preferences.length})
                  </h3>
                  <button
                    onClick={() => setPreferences([])}
                    className="text-xs text-[#137fec] hover:underline"
                  >
                    Reset All
                  </button>
                </div>

                {/* Preference Cards */}
                {preferences.map((pref) => {
                  const config = getAmenityConfig(pref.amenityType);
                  return (
                    <div
                      key={pref.id}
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
                          onClick={() => removePreference(pref.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors"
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
                              onClick={() => updatePreference(pref.id, { priority: p })}
                              className={`text-[10px] py-1.5 rounded font-medium transition-colors ${pref.priority === p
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
                              updatePreference(pref.id, {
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
                            <div className="flex items-center px-2 py-1.5 rounded bg-[#101922] border border-[#233648]">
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
                                  updatePreference(pref.id, {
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
                            <div className="flex items-center px-2 py-1.5 rounded bg-[#101922] border border-[#233648]">
                              <span className="material-symbols-outlined text-slate-400 text-sm mr-1.5">
                                reviews
                              </span>
                              <input
                                type="number"
                                min="0"
                                value={pref.minReviews || ""}
                                onChange={(e) =>
                                  updatePreference(pref.id, {
                                    minReviews: e.target.value ? parseInt(e.target.value) : undefined,
                                  })
                                }
                                className="w-full bg-transparent border-none p-0 text-xs font-bold focus:ring-0"
                                placeholder="Any"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {preferences.length === 0 && (
                  <div className="text-center py-8 text-[#92adc9]">
                    <span className="material-symbols-outlined text-4xl mb-2 block opacity-50">
                      filter_list_off
                    </span>
                    <p className="text-sm">No filters added yet</p>
                    <p className="text-xs mt-1">Search above to add amenities</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <ResultsPanel result={analysisResult} />
          )}
        </div>

        {/* Right Panel - Map */}
        <div className="flex-1 relative bg-[#0d141c] overflow-hidden flex flex-col">
          {/* Error Display */}
          {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg">
              {error}
              <button onClick={() => setError(null)} className="ml-3 hover:text-red-200">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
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
              <div className="flex-1 p-4">
                <ResultsMap result={analysisResult} className="h-full" />
              </div>
            )
          )}
        </div>
      </div>
    </MapProvider>
  );
}

/**
 * Results Panel - Shows score breakdown with enhanced design
 */
function ResultsPanel({ result }: { result: PropertyAnalysisResponse | null }) {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set([0]));
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());

  if (!result) return null;

  const toggleExpanded = (index: number) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const toggleFilter = (category: string) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const filteredBreakdown = activeFilters.size > 0
    ? result.scoreBreakdown.filter(item => activeFilters.has(item.category))
    : result.scoreBreakdown;

  const getScoreLabel = (score: number) => {
    if (score >= 85) return { label: "Excellent Match", color: "text-green-400" };
    if (score >= 70) return { label: "Good Match", color: "text-green-400" };
    if (score >= 50) return { label: "Acceptable", color: "text-yellow-400" };
    return { label: "Needs Review", color: "text-red-400" };
  };

  const scoreInfo = getScoreLabel(result.overallScore);

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Analysis Target Header */}
      <div className="p-5 border-b border-[#233648]">
        <p className="text-[10px] uppercase tracking-wider text-[#92adc9] mb-1">Analysis Target</p>
        <h2 className="text-xl font-bold text-white mb-1">{result.address?.split(",")[0] || "Property"}</h2>
        <p className="text-sm text-[#92adc9]">
          {result.address?.split(",").slice(1).join(",").trim() || "Location"} • Generated {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>
      </div>

      {/* Overall Score */}
      <div className="p-5 border-b border-[#233648]">
        <div className="flex items-center gap-4">
          {/* Circular Progress - Larger to prevent text overlap */}
          <div className="relative w-28 h-28 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#233648"
                strokeWidth="5"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke={result.overallScore >= 70 ? "#22c55e" : result.overallScore >= 50 ? "#eab308" : "#ef4444"}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${(result.overallScore / 100) * 263.89} 263.89`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-2xl font-bold ${result.overallScore >= 70 ? "text-green-400" : result.overallScore >= 50 ? "text-yellow-400" : "text-red-400"}`}>
                {Math.round(result.overallScore)}%
              </span>
            </div>
          </div>
          <div>
            <h3 className={`text-lg font-bold ${scoreInfo.color}`}>{scoreInfo.label}</h3>
            <p className="text-sm text-[#92adc9]">
              This location aligns strongly with your preferences for commute and amenities.
            </p>
          </div>
        </div>
      </div>

      {/* Dealbreakers */}
      {result.hasDealbreakers && (
        <div className="p-4 border-b border-[#233648] bg-red-500/5">
          <h4 className="text-sm font-bold text-red-400 mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">error</span>
            Dealbreakers
          </h4>
          <ul className="space-y-1">
            {result.dealbreakers.map((db, i) => (
              <li key={i} className="text-sm text-red-300">{db}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Amenity Breakdown */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[#137fec] text-lg">list_alt</span>
            Amenity Breakdown
          </h4>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-4">
          {Array.from(new Set(result.scoreBreakdown.map(s => s.category))).slice(0, 5).map(category => (
            <button
              key={category}
              onClick={() => toggleFilter(category)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${activeFilters.has(category)
                ? "bg-[#137fec] text-white"
                : "bg-[#1c2a36] text-[#92adc9] hover:bg-[#233648]"
                }`}
            >
              {category.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        {/* Score Items */}
        <div className="space-y-2">
          {filteredBreakdown.map((item, i) => {
            const isExpanded = expandedItems.has(i);
            const statusColor = item.score >= 80 ? "bg-green-500" : item.score >= 60 ? "bg-yellow-500" : "bg-red-500";
            const statusLabel = item.score >= 80 ? "Ideal" : item.score >= 60 ? "Acceptable" : "Far";

            return (
              <div key={i} className="rounded-lg bg-[#16212b] border border-[#233648] overflow-hidden">
                <button
                  onClick={() => toggleExpanded(i)}
                  className="w-full p-3 flex items-center justify-between hover:bg-[#1c2a36] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-1 h-10 rounded-full ${statusColor}`} />
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white text-sm capitalize">
                          {item.closestPlaceName || item.category.replace(/_/g, " ")}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${item.score >= 80 ? "bg-green-500/20 text-green-400" :
                          item.score >= 60 ? "bg-yellow-500/20 text-yellow-400" :
                            "bg-red-500/20 text-red-400"
                          }`}>
                          {statusLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#92adc9]">
                        {item.closestDistance ? `${(item.closestDistance / 1609.34).toFixed(1)} mi` : ""} • {item.category.replace(/_/g, " ")}
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[#92adc9]">
                    {isExpanded ? "expand_less" : "expand_more"}
                  </span>
                </button>

                {isExpanded && (
                  <div className="px-3 pb-3 border-t border-[#233648]">
                    <div className="pt-3">
                      <div className="flex items-center justify-between text-xs text-[#92adc9] mb-1">
                        <span>Driving Time Analysis</span>
                        <span>Target: &lt; 10m</span>
                      </div>
                      <div className="h-2 bg-[#233648] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${statusColor}`}
                          style={{ width: `${Math.min(item.score, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1 text-[10px]">
                        <span className="text-green-400">Best: 5m</span>
                        <span className="text-yellow-400">Optimal: 7m</span>
                        <span className="text-red-400">Worst: 15m</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#92adc9] mt-2">{item.message}</p>

                    {/* Places list sorted by distance */}
                    {result.amenitiesByCategory[item.category] && result.amenitiesByCategory[item.category].length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-medium text-[#92adc9]">Nearby Places:</p>
                        {[...result.amenitiesByCategory[item.category]]
                          .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
                          .slice(0, 5)
                          .map((place, idx) => (
                            <div key={place.placeId} className="flex items-start justify-between text-[11px] py-1 border-t border-[#233648]/50">
                              <div className="flex-1">
                                <p className="text-white font-medium">{place.name}</p>
                                {place.rating && (
                                  <div className="flex items-center gap-1 mt-0.5">
                                    <span className="material-symbols-outlined text-yellow-500" style={{fontSize: "10px"}}>star</span>
                                    <span className="text-[#92adc9]">{place.rating.toFixed(1)}</span>
                                  </div>
                                )}
                              </div>
                              <span className="text-[#92adc9] ml-2">
                                {(place.distance / 1609.34).toFixed(1)} mi
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Pro Tip */}
        <div className="mt-4 p-3 rounded-lg bg-[#137fec]/10 border border-[#137fec]/20">
          <p className="text-xs text-[#92adc9]">
            <span className="font-bold text-[#137fec]">Pro Tip:</span> Adjust your &ldquo;Max Tolerance&rdquo; in settings to recalculate these fitment scores based on new commute patterns.
          </p>
        </div>
      </div>
    </div>
  );
}
