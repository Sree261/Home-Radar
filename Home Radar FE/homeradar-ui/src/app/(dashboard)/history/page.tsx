"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import { getSavedProperties, deleteSavedProperty, type SavedProperty } from "@/lib/api/savedProperties";

const filterOptions = ["Grocery", "Schools", "Parks", "Gyms", "Dining"];



export default function HistoryPage() {
    const [properties, setProperties] = useState<SavedProperty[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
    const [mustHaveOnly, setMustHaveOnly] = useState(false);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    useEffect(() => {
        loadProperties();
    }, []);

    const loadProperties = async () => {
        try {
            setIsLoading(true);
            const data = await getSavedProperties();
            setProperties(data);
        } catch (err) {
            setError("Failed to load history");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.preventDefault(); // Prevent navigation
        if (!confirm("Are you sure you want to remove this property?")) return;

        try {
            await deleteSavedProperty(id);
            setProperties(prev => prev.filter(p => p.id !== id));
        } catch (err) {
            alert("Failed to delete property");
        }
    };

    const toggleFilter = (filter: string) => {
        setActiveFilters((prev) => {
            const next = new Set(prev);
            if (next.has(filter)) {
                next.delete(filter);
            } else {
                next.add(filter);
            }
            return next;
        });
    };

    const getScoreLabel = (score: number) => {
        if (score >= 85) return "EXCELLENT";
        if (score >= 70) return "GOOD";
        if (score >= 50) return "AVERAGE";
        return "POOR";
    };

    const getScoreColor = (score: number, label: string) => {
        if (label === "PENDING") return "bg-yellow-500";
        if (score >= 85) return "bg-green-500";
        if (score >= 70) return "bg-green-500";
        if (score >= 50) return "bg-blue-500";
        return "bg-red-500";
    };

    const filteredProperties = properties
        .filter((property) =>
            property.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (property.city && property.city.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .sort((a, b) => {
            switch (sortBy) {
                case "newest":
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case "oldest":
                    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                case "score-high":
                    return b.overallScore - a.overallScore;
                case "score-low":
                    return a.overallScore - b.overallScore;
                default:
                    return 0;
            }
        });

    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="flex-shrink-0 p-4 md:p-6 border-b border-[#233648]">
                <h1 className="text-2xl font-bold text-white mb-2">Saved Properties</h1>
                <p className="text-[#92adc9]">
                    Review your previously analyzed locations and fitment scores. Deep dive into your
                    reports.
                </p>
            </header>

            {/* Search and Filters Bar */}
            <div className="flex-shrink-0 p-4 border-b border-[#233648] space-y-4">
                {/* Search Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                    {/* Search Input */}
                    <div className="flex-1 relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f748a]">
                            <span className="material-symbols-outlined text-xl">search</span>
                        </div>
                        <input
                            type="text"
                            placeholder="Filter by address, city, or zip..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#1c2a36] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] transition-colors text-sm"
                        />
                    </div>

                    {/* Sort Dropdown */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <span className="text-[#92adc9] text-sm hidden sm:inline">Sort:</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="h-10 px-3 rounded-lg bg-[#1c2a36] border border-[#233648] text-white text-sm focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec] w-full sm:w-auto"
                        >
                            <option value="newest">Newest</option>
                            <option value="oldest">Oldest</option>
                            <option value="score-high">Score: High to Low</option>
                            <option value="score-low">Score: Low to High</option>
                        </select>
                    </div>

                    {/* Active Filter Badge */}
                    {activeFilters.size > 0 && (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#137fec]/20 border border-[#137fec]/30 min-h-[44px]">
                            <span className="text-[#137fec] text-sm font-medium">
                                Score: High to Low
                            </span>
                            <button
                                onClick={() => setActiveFilters(new Set())}
                                className="text-[#137fec] hover:text-white touch-target flex items-center justify-center"
                            >
                                <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                        </div>
                    )}

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-1 bg-[#1c2a36] border border-[#233648] rounded-lg p-1 self-end sm:self-auto">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-2 rounded touch-target flex items-center justify-center ${viewMode === "grid" ? "bg-[#137fec] text-white" : "text-[#92adc9] hover:text-white"
                                }`}
                        >
                            <span className="material-symbols-outlined text-lg">grid_view</span>
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded touch-target flex items-center justify-center ${viewMode === "list" ? "bg-[#137fec] text-white" : "text-[#92adc9] hover:text-white"
                                }`}
                        >
                            <span className="material-symbols-outlined text-lg">view_list</span>
                        </button>
                    </div>
                </div>

                {/* Filter Pills Row */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className="text-[#92adc9] text-sm flex items-center gap-1">
                        <span className="material-symbols-outlined text-lg">filter_alt</span>
                        Filter Amenities:
                    </span>
                    {filterOptions.map((filter) => (
                        <button
                            key={filter}
                            onClick={() => toggleFilter(filter)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors min-h-[44px] ${activeFilters.has(filter)
                                ? "bg-[#137fec] text-white"
                                : "bg-[#1c2a36] text-[#92adc9] hover:bg-[#233648]"
                                }`}
                        >
                            {filter}
                        </button>
                    ))}
                    <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto mt-2 sm:mt-0">
                        <span className="text-[#92adc9] text-sm">Must Have Only</span>
                        <button
                            onClick={() => setMustHaveOnly(!mustHaveOnly)}
                            className={`w-12 h-7 rounded-full transition-colors relative ${mustHaveOnly ? "bg-[#137fec]" : "bg-[#233648]"
                                }`}
                        >
                            <div
                                className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${mustHaveOnly ? "left-6" : "left-1"
                                    }`}
                            />
                        </button>
                    </div>
                </div>
            </div>

            {/* Property Cards Grid */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6">
                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <span className="material-symbols-outlined text-4xl text-[#137fec] animate-spin">progress_activity</span>
                    </div>
                ) : properties.length === 0 ? (
                    // No properties at all - show enhanced empty state with CTA
                    <div className="flex flex-col items-center justify-center py-12 md:py-20 px-4 max-w-md mx-auto">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#137fec]/10 flex items-center justify-center mb-4 md:mb-6">
                            <span className="material-symbols-outlined text-4xl md:text-5xl text-[#137fec]">home_work</span>
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-white mb-2 md:mb-3">No Properties Yet</h3>
                        <p className="text-[#92adc9] text-center text-sm md:text-base mb-4 md:mb-6 leading-relaxed">
                            Start analyzing locations to build your saved properties collection.
                            Each analysis gives you a detailed fitment score based on your preferences.
                        </p>
                        <Link
                            href="/analyze"
                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#137fec] hover:bg-[#1171d4] text-white font-medium transition-colors min-h-[44px]"
                        >
                            <span className="material-symbols-outlined">radar</span>
                            Analyze Your First Property
                        </Link>
                    </div>
                ) : filteredProperties.length === 0 ? (
                    // Has properties but no search/filter matches - show clear filters state
                    <div className="flex flex-col items-center justify-center py-12 md:py-20 px-4">
                        <span className="material-symbols-outlined text-4xl text-[#233648] mb-4">search_off</span>
                        <h3 className="text-xl font-bold text-white mb-2">No Matches Found</h3>
                        <p className="text-[#92adc9] text-center text-sm mb-4">
                            No saved properties match your current search or filters.
                        </p>
                        <button
                            onClick={() => { setSearchQuery(""); setActiveFilters(new Set()); }}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#233648] hover:border-[#137fec] text-[#92adc9] hover:text-white transition-colors min-h-[44px]"
                        >
                            <span className="material-symbols-outlined text-sm">filter_alt_off</span>
                            Clear All Filters
                        </button>
                    </div>
                ) : (
                    <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
                        {filteredProperties.map((property) => (
                            <div
                                key={property.id}
                                className="bg-[#1c2a36] rounded-xl border border-[#233648] overflow-hidden hover:border-[#137fec]/50 transition-colors group relative"
                            >
                                {/* Delete Button - Absolute Top Right */}
                                <button
                                    onClick={(e) => handleDelete(e, property.id)}
                                    className="absolute top-2 right-2 z-20 p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/50 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-red-500/80 transition-all"
                                    title="Delete property"
                                >
                                    <span className="material-symbols-outlined text-base">delete</span>
                                </button>

                                {/* Image */}
                                <div className="relative h-40 overflow-hidden bg-[#0f1721]">
                                    {/* Placeholder pattern since we don't store images yet */}
                                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-5xl text-[#233648]">apartment</span>
                                    </div>

                                    {/* Score Badge */}
                                    <div
                                        className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-lg ${getScoreColor(
                                            property.overallScore,
                                            getScoreLabel(property.overallScore)
                                        )} text-white text-xs font-bold flex items-center gap-1 shadow-lg`}
                                    >
                                        <span className="text-sm font-bold">{property.overallScore}</span>
                                        {getScoreLabel(property.overallScore)}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <h3 className="text-lg font-bold text-white mb-1 truncate" title={property.address}>
                                        {property.address.split(",")[0]}
                                    </h3>
                                    <p className="text-[#92adc9] text-sm flex items-center gap-1 mb-3">
                                        <span className="material-symbols-outlined text-sm">location_on</span>
                                        {property.city || "Unknown City"}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs text-[#92adc9] mb-4">
                                        <span className="flex items-center gap-1">
                                            <span className="material-symbols-outlined text-sm">calendar_today</span>
                                            {new Date(property.analyzedAt).toLocaleDateString()}
                                        </span>
                                        {property.hasDealbreakers && (
                                            <span className="flex items-center gap-1 text-red-400">
                                                <span className="material-symbols-outlined text-sm">warning</span>
                                                Dealbreakers
                                            </span>
                                        )}
                                    </div>
                                    <Link
                                        href={`/analyze?id=${property.id}`}
                                        className="w-full h-10 min-h-[44px] rounded-lg bg-[#137fec] hover:bg-[#1171d4] text-white font-medium flex items-center justify-center gap-2 transition-colors text-sm"
                                    >
                                        View Analysis
                                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                    </Link>
                                </div>
                            </div>
                        ))}

                        {/* Add New Property Card */}
                        <Link
                            href="/analyze"
                            className="bg-[#1c2a36]/50 rounded-xl border-2 border-dashed border-[#233648] hover:border-[#137fec]/50 transition-colors flex flex-col items-center justify-center p-6 md:p-8 min-h-[200px] sm:min-h-[320px] group"
                        >
                            <div className="w-16 h-16 rounded-full bg-[#233648] group-hover:bg-[#137fec]/20 flex items-center justify-center mb-4 transition-colors">
                                <span className="material-symbols-outlined text-[#92adc9] group-hover:text-[#137fec] text-3xl transition-colors">
                                    add_location
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">Analyze New Property</h3>
                            <p className="text-[#92adc9] text-sm text-center">
                                Start a new search to get a fitment score.
                            </p>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
