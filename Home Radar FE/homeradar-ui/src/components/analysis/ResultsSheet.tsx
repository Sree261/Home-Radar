"use client";

import { useState } from "react";
import { ResultsPanel } from "./ResultsPanel";
import type { PropertyAnalysisResponse } from "@/types";

interface ResultsSheetProps {
    result: PropertyAnalysisResponse | null;
    className?: string;
    visibleCategories: Set<string>;
    onToggleCategory: (category: string) => void;
}

export function ResultsSheet({ result, className = "", visibleCategories, onToggleCategory }: ResultsSheetProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!result) return null;

    return (
        <div
            className={`fixed bottom-0 left-0 right-0 bg-[#111a22] border-t border-[#233648] shadow-[0_-4px_20px_rgba(0,0,0,0.5)] transition-all duration-300 ease-in-out z-40 flex flex-col ${className}`}
            style={{
                height: isExpanded ? '85vh' : 'min(450px, 55vh)', // Proportional to viewport on small screens
                maxHeight: '85vh'
            }}
        >
            {/* Drag Handle / Toggle */}
            <button
                className="w-full flex items-center justify-center py-3 cursor-pointer hover:bg-[#1c2936] transition-colors border-b border-[#233648]/50 flex-shrink-0 min-h-[44px]"
                onClick={() => setIsExpanded(!isExpanded)}
                aria-label={isExpanded ? "Collapse results" : "Expand results"}
            >
                <div className="w-12 h-1.5 bg-[#233648] rounded-full" />
            </button>

            {/* Content Container */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* 
                  ResultsPanel is overflow-y-auto, so it will scroll within this container.
                  Since parent (this div) is flex-1 in a vertical flex container with fixed height,
                  it will take remaining space and force scrolling.
                */}
                <ResultsPanel
                    result={result}
                    visibleCategories={visibleCategories}
                    onToggleCategory={onToggleCategory}
                />

                {/* Expand Gradient Overlay (only when collapsed) */}
                {!isExpanded && (
                    <div
                        className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#111a22] to-transparent pointer-events-none z-10"
                        aria-hidden="true"
                    />
                )}
            </div>
        </div>
    );
}
