"use client";

import { useState, useEffect } from "react";
import type { PropertyAnalysisResponse } from "@/types";

interface ResultsPanelProps {
    result: PropertyAnalysisResponse | null;
    visibleCategories: Set<string>;
    onToggleCategory: (category: string) => void;
    onPlaceClick?: (placeId: string) => void;
    highlightedCategory?: string | null;
}

/**
 * Results Panel - Shows score breakdown with enhanced design
 */
export function ResultsPanel({ result, visibleCategories, onToggleCategory, onPlaceClick, highlightedCategory }: ResultsPanelProps) {
    const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set([0]));

    if (!result) return null;

    // Defensive default values
    const scoreBreakdown = result.scoreBreakdown || [];
    const dealbreakers = result.dealbreakers || [];
    const amenitiesMap = result.amenitiesByCategory || {};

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

    const filteredBreakdown = visibleCategories.size > 0
        ? scoreBreakdown.filter(item => visibleCategories.has(item.category))
        : scoreBreakdown;

    // Handle highlighted category from map marker click
    useEffect(() => {
        if (!highlightedCategory) return;
        const index = filteredBreakdown.findIndex(item => item.category === highlightedCategory);
        if (index === -1) return;
        // Expand the item
        setExpandedItems(prev => new Set(prev).add(index));
        // Scroll to it
        setTimeout(() => {
            const el = document.getElementById(`breakdown-${highlightedCategory}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    }, [highlightedCategory, filteredBreakdown]);

    const getScoreLabel = (score: number) => {
        if (score >= 85) return { label: "Excellent Match", color: "text-green-400" };
        if (score >= 70) return { label: "Good Match", color: "text-green-400" };
        if (score >= 50) return { label: "Acceptable", color: "text-yellow-400" };
        return { label: "Needs Review", color: "text-red-400" };
    };

    const getScoreDescription = (score: number) => {
        if (score >= 85) return "This location is an excellent match for your lifestyle preferences.";
        if (score >= 70) return "This location aligns well with most of your preferences.";
        if (score >= 50) return "This location meets some of your preferences but has room for improvement.";
        return "This location may not meet your key preferences. Review the breakdown below.";
    };

    const scoreInfo = getScoreLabel(result.overallScore || 0);

    return (
        <div className="flex-1 overflow-y-auto">
            {/* Analysis Target Header */}
            <div className="p-5 border-b border-[#233648]">
                <p className="text-[10px] uppercase tracking-wider text-[#92adc9] mb-1">Analysis Target</p>
                <h2 className="text-lg sm:text-xl font-bold text-white mb-1">{result.address?.split(",")[0] || "Property"}</h2>
                <p className="text-sm text-[#92adc9]">
                    {result.address?.split(",").slice(1).join(",").trim() || "Location"} • Generated {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
            </div>

            {/* Overall Score */}
            <div className="p-5 border-b border-[#233648]">
                <div className="flex items-center gap-4">
                    {/* Circular Progress - Larger to prevent text overlap */}
                    <div className="relative w-20 h-20 sm:w-28 sm:h-28 flex-shrink-0">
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
                                strokeDasharray={`${((result.overallScore || 0) / 100) * 263.89} 263.89`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className={`text-xl sm:text-2xl font-bold ${result.overallScore >= 70 ? "text-green-400" : result.overallScore >= 50 ? "text-yellow-400" : "text-red-400"}`}>
                                {Math.round(result.overallScore || 0)}%
                            </span>
                        </div>
                    </div>
                    <div>
                        <h3 className={`text-lg font-bold ${scoreInfo.color}`}>{scoreInfo.label}</h3>
                        <p className="text-sm text-[#92adc9]">
                            {getScoreDescription(result.overallScore || 0)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Dealbreakers */}
            {result.hasDealbreakers && dealbreakers.length > 0 && (
                <div className="p-4 border-b border-[#233648] bg-red-500/5">
                    <h4 className="text-sm font-bold text-red-400 mb-2 flex items-center gap-2">
                        <span className="material-symbols-outlined text-lg">error</span>
                        Dealbreakers
                    </h4>
                    <ul className="space-y-1">
                        {dealbreakers.map((db, i) => (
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
                <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4">
                    {Array.from(new Set(scoreBreakdown.map(s => s.category))).map(category => (
                        <button
                            key={category}
                            onClick={() => onToggleCategory(category)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors min-h-[44px] flex items-center ${visibleCategories.has(category)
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
                        const score = item.score || 0;
                        const statusColor = score >= 80 ? "bg-green-500" : score >= 60 ? "bg-yellow-500" : "bg-red-500";
                        const statusLabel = score >= 80 ? "Ideal" : score >= 60 ? "Acceptable" : "Far";
                        const places = amenitiesMap[item.category] || [];

                        return (
                            <div key={i} id={`breakdown-${item.category}`} className="rounded-lg bg-[#16212b] border border-[#233648] overflow-hidden">
                                <button
                                    onClick={() => toggleExpanded(i)}
                                    className="w-full p-3 flex items-center justify-between hover:bg-[#1c2a36] transition-colors min-h-[44px]"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-1 h-10 rounded-full ${statusColor}`} />
                                        <div className="text-left">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-white text-sm capitalize">
                                                    {item.category.replace(/_/g, " ")}
                                                </span>
                                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${score >= 80 ? "bg-green-500/20 text-green-400" :
                                                    score >= 60 ? "bg-yellow-500/20 text-yellow-400" :
                                                        "bg-red-500/20 text-red-400"
                                                    }`}>
                                                    {statusLabel}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-[#92adc9]">
                                                {item.closestDistance ? `${(item.closestDistance / 1609.34).toFixed(1)} mi` : ""}
                                                {item.closestPlaceName ? ` • ${item.closestPlaceName}` : ""}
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
                                                <span>Category Score</span>
                                                <span>{Math.round(score)}%</span>
                                            </div>
                                            <div className="h-2 bg-[#233648] rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${statusColor}`}
                                                    style={{ width: `${Math.min(score, 100)}%` }}
                                                />
                                            </div>
                                            {item.closestDistance && (
                                                <div className="mt-1 text-[10px] text-[#92adc9]">
                                                    Closest: {(item.closestDistance / 1609.34).toFixed(1)} mi
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-[11px] text-[#92adc9] mt-2">{item.message}</p>

                                        {/* Places list sorted by distance */}
                                        {places.length > 0 && (
                                            <div className="mt-3 space-y-2">
                                                <p className="text-xs font-medium text-[#92adc9]">Nearby Places:</p>
                                                {[...places]
                                                    .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
                                                    .slice(0, 5)
                                                    .map((place, idx) => (
                                                        <div
                                                            key={place.placeId}
                                                            onClick={() => onPlaceClick?.(place.placeId)}
                                                            className="flex items-start justify-between text-[11px] py-2 border-t border-[#233648]/50 cursor-pointer hover:bg-[#1c2a36] transition-colors rounded px-2 -mx-2"
                                                        >
                                                            <div className="flex-1">
                                                                <p className="text-white font-medium">{place.name}</p>
                                                                <div className="flex items-center gap-3 mt-1">
                                                                    {place.rating && (
                                                                        <div className="flex items-center gap-1">
                                                                            <span className="material-symbols-outlined text-yellow-500" style={{ fontSize: "10px" }}>star</span>
                                                                            <span className="text-[#92adc9]">{place.rating.toFixed(1)}</span>
                                                                        </div>
                                                                    )}
                                                                    {/* Travel Times */}
                                                                    {place.walkingTime && (
                                                                        <div className="flex items-center gap-1 text-[#92adc9]">
                                                                            <span className="material-symbols-outlined" style={{ fontSize: "10px" }}>directions_walk</span>
                                                                            <span>{place.walkingTime.durationText}</span>
                                                                        </div>
                                                                    )}
                                                                    {place.drivingTime && (
                                                                        <div className="flex items-center gap-1 text-[#92adc9]">
                                                                            <span className="material-symbols-outlined" style={{ fontSize: "10px" }}>directions_car</span>
                                                                            <span>{place.drivingTime.durationText}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-col items-end gap-1">
                                                                <span className="text-[#92adc9]">
                                                                    {(place.distance / 1609.34).toFixed(1)} mi
                                                                </span>
                                                                <a
                                                                    href={place.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${place.coordinates.lat},${place.coordinates.lon}&query_place_id=${place.placeId}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center justify-center gap-1 text-[10px] text-[#137fec] hover:text-[#3399ff] transition-colors min-h-[44px] min-w-[44px]"
                                                                >
                                                                    <span className="material-symbols-outlined" style={{ fontSize: "12px" }}>open_in_new</span>
                                                                    Maps
                                                                </a>
                                                            </div>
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
                        <span className="font-bold text-[#137fec]">Pro Tip:</span> Use filter pills above to focus on specific amenity categories, or adjust your preferences and re-analyze for updated scores.
                    </p>
                </div>
            </div>
        </div>
    );
}
