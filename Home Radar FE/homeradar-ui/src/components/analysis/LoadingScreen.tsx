"use client";

import { useState, useEffect } from "react";

interface LoadingScreenProps {
    onCancel?: () => void;
    progress?: number;
    status?: string;
}

/**
 * Full-screen radar loading animation
 * Displays during property analysis with progress indicator
 */
export function LoadingScreen({
    onCancel,
    progress: externalProgress,
    status = "Analyzing property values..."
}: LoadingScreenProps) {
    const [internalProgress, setInternalProgress] = useState(0);
    const progress = externalProgress ?? internalProgress;

    // Simulate progress if not provided externally
    useEffect(() => {
        if (externalProgress !== undefined) return;

        const interval = setInterval(() => {
            setInternalProgress(prev => {
                if (prev >= 95) return prev;
                // Slow down as we approach 100
                const increment = Math.random() * (prev < 50 ? 3 : 1);
                return Math.min(prev + increment, 95);
            });
        }, 200);

        return () => clearInterval(interval);
    }, [externalProgress]);

    return (
        <div className="fixed inset-0 z-50 bg-[#101922] flex flex-col items-center justify-center">
            {/* Header */}
            <header className="absolute top-0 left-0 right-0 h-14 sm:h-16 flex items-center justify-between px-4 sm:px-6 border-b border-[#233648]/50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#137fec]/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[#137fec] text-xl">
                            radar
                        </span>
                    </div>
                    <span className="text-white font-bold">Home Radar</span>
                </div>
                <nav className="hidden sm:flex items-center gap-6">
                    <span className="text-slate-400 text-sm">Dashboard</span>
                    <span className="text-slate-400 text-sm">History</span>
                    <span className="text-slate-400 text-sm">Settings</span>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500" />
                </nav>
            </header>

            {/* Radar Animation */}
            <div className="relative w-48 h-48 sm:w-64 sm:h-64 mb-8">
                {/* Outer rings */}
                <div className="absolute inset-0 rounded-full border-2 border-[#233648]" />
                <div className="absolute inset-[10%] rounded-full border border-[#233648]/70" />
                <div className="absolute inset-[20%] rounded-full border border-[#233648]/50" />
                <div className="absolute inset-[30%] rounded-full border border-[#233648]/30" />

                {/* Center dot */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-[#137fec]" />
                </div>

                {/* Crosshairs */}
                <div className="absolute top-1/2 left-0 right-0 h-px bg-[#233648]/50 -translate-y-1/2" />
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#233648]/50 -translate-x-1/2" />

                {/* Radar sweep */}
                <div
                    className="absolute inset-0 rounded-full animate-radar-sweep"
                    style={{
                        background: "conic-gradient(from 0deg, transparent 0deg, transparent 330deg, rgba(19, 127, 236, 0.3) 350deg, rgba(19, 127, 236, 0.6) 360deg)",
                    }}
                />

                {/* Detected dots (amenities) */}
                <div className="absolute top-[35%] left-[25%] w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
                <div className="absolute top-[20%] right-[30%] w-2 h-2 rounded-full bg-[#137fec] animate-pulse" style={{ animationDelay: "0.3s" }} />
                <div className="absolute bottom-[30%] right-[25%] w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" style={{ animationDelay: "0.6s" }} />
                <div className="absolute bottom-[25%] left-[35%] w-2 h-2 rounded-full bg-[#eab308] animate-pulse" style={{ animationDelay: "0.9s" }} />
            </div>

            {/* Text */}
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
                Scanning the neighborhood...
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mb-8">
                Identifying local amenities and property values within 5 miles.
            </p>

            {/* Progress Section */}
            <div className="w-full max-w-md px-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#137fec] text-sm animate-pulse">
                            sync
                        </span>
                        <span className="text-slate-300 text-sm">{status}</span>
                    </div>
                    <span className="text-[#137fec] font-bold">{Math.round(progress)}%</span>
                </div>
                <div className="h-1.5 bg-[#233648] rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-[#137fec] to-[#3b82f6] rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Cancel Button */}
            {onCancel && (
                <button
                    onClick={onCancel}
                    className="mt-8 flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#233648] hover:bg-[#1c2a36] text-slate-300 transition-colors min-h-[44px] w-full sm:w-auto max-w-xs sm:max-w-none"
                >
                    <span className="material-symbols-outlined text-lg">close</span>
                    Cancel Analysis
                </button>
            )}
        </div>
    );
}
