"use client";

import { useState } from "react";
import { AMENITY_CATEGORIES, getAmenityStyle, colorClasses } from "@/lib/amenityConfig";

interface CategoryBrowserProps {
    onSelectAmenity: (amenityType: string) => void;
    onRemoveAmenity?: (amenityType: string) => void;
    selectedAmenities: string[];
    disabled?: boolean;
}

/**
 * Category Browser Component
 * 
 * Collapsible accordion displaying all 27 amenities organized by category.
 * Allows users to browse and add amenities by clicking on chips.
 */
export function CategoryBrowser({
    onSelectAmenity,
    onRemoveAmenity,
    selectedAmenities,
    disabled = false,
}: CategoryBrowserProps) {
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

    const toggleCategory = (categoryName: string) => {
        setExpandedCategories((prev) => {
            const next = new Set(prev);
            if (next.has(categoryName)) {
                next.delete(categoryName);
            } else {
                next.add(categoryName);
            }
            return next;
        });
    };

    const isAmenitySelected = (type: string): boolean => {
        return selectedAmenities.some(
            (selected) => selected.toLowerCase() === type.toLowerCase()
        );
    };

    return (
        <div className="space-y-2">
            <h4 className="text-xs font-medium text-[#92adc9] uppercase tracking-wider mb-3">
                Browse by Category
            </h4>

            <div className="space-y-1">
                {AMENITY_CATEGORIES.map((category) => {
                    const isExpanded = expandedCategories.has(category.name);
                    const availableCount = category.amenityTypes.filter(
                        (type) => !isAmenitySelected(type)
                    ).length;

                    return (
                        <div
                            key={category.name}
                            className="rounded-lg border border-[#233648] bg-[#16212b] overflow-hidden"
                        >
                            {/* Category Header */}
                            <button
                                onClick={() => toggleCategory(category.name)}
                                disabled={disabled}
                                className={`
                  w-full flex items-center justify-between p-3
                  hover:bg-[#1c2936] transition-colors
                  disabled:opacity-50 disabled:cursor-not-allowed
                  min-h-[44px]
                `}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`p-1.5 rounded ${colorClasses[category.colorClass]}`}>
                                        <span className="material-symbols-outlined text-sm">
                                            {category.icon}
                                        </span>
                                    </div>
                                    <span className="text-sm font-medium text-white">
                                        {category.name}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-[#233648] text-[10px] text-[#92adc9]">
                                        {availableCount}/{category.amenityTypes.length}
                                    </span>
                                </div>
                                <span className="material-symbols-outlined text-[#92adc9] text-lg">
                                    {isExpanded ? "expand_less" : "expand_more"}
                                </span>
                            </button>

                            {/* Expanded Content */}
                            {isExpanded && (
                                <div className="px-3 pb-3 border-t border-[#233648]">
                                    <div className="flex flex-wrap gap-2 pt-3">
                                        {category.amenityTypes.map((type) => {
                                            const style = getAmenityStyle(type);
                                            const isSelected = isAmenitySelected(type);
                                            const displayName = type.replace(/_/g, " ");

                                            return (
                                                <button
                                                    key={type}
                                                    onClick={() => {
                                                        if (isSelected && onRemoveAmenity) {
                                                            onRemoveAmenity(type);
                                                        } else if (!isSelected) {
                                                            onSelectAmenity(type);
                                                        }
                                                    }}
                                                    disabled={disabled}
                                                    className={`
                            flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg
                            text-xs font-medium transition-all duration-200
                            min-h-[44px]
                            ${isSelected
                                                            ? "bg-[#137fec]/20 text-[#137fec] border border-[#137fec]/30 hover:bg-[#137fec]/30 cursor-pointer"
                                                            : `${colorClasses[style.tailwindColor]} border border-transparent hover:border-[#137fec]/30 hover:scale-105`
                                                        }
                            disabled:opacity-50 disabled:cursor-not-allowed
                          `}
                                                    title={isSelected ? (onRemoveAmenity ? `Remove ${displayName}` : "Already added") : `Add ${displayName}`}
                                                >
                                                    <span className="material-symbols-outlined text-sm">
                                                        {isSelected ? "check" : style.icon}
                                                    </span>
                                                    <span className="capitalize">{displayName}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <p className="text-[10px] text-[#5f748a] text-center pt-2">
                Click on an amenity to add it to your preferences
            </p>
        </div>
    );
}
