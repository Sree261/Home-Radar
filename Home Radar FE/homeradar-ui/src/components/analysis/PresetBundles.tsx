"use client";

import { PRESET_BUNDLES, type PresetBundle } from "@/lib/presetBundles";
import { colorClasses } from "@/lib/amenityConfig";

interface PresetBundlesProps {
    onSelectPreset: (bundle: PresetBundle) => void;
    disabled?: boolean;
    selectedBundleId?: string | null;
}

/**
 * Preset Bundles Component
 * 
 * Displays clickable preset cards for quick amenity configuration.
 * Each card represents a lifestyle persona (Family, Young Professional, Retiree).
 */
export function PresetBundles({ onSelectPreset, disabled = false, selectedBundleId = null }: PresetBundlesProps) {
    return (
        <div className="space-y-3">
            <h4 className="text-xs font-medium text-[#92adc9] uppercase tracking-wider">
                Quick Start with Presets
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRESET_BUNDLES.map((bundle) => {
                    const isSelected = bundle.id === selectedBundleId;
                    return (
                        <button
                            key={bundle.id}
                            type="button"
                            onClick={() => onSelectPreset(bundle)}
                            disabled={disabled}
                            className={`
              group relative flex flex-col items-center p-3 rounded-xl
              border ${isSelected
                                    ? 'border-[#137fec] bg-[#137fec]/10 ring-2 ring-[#137fec]/50'
                                    : 'border-[#233648] bg-[#16212b]'}
              hover:border-[#137fec]/50 hover:bg-[#1c2936]
              focus:outline-none focus:ring-2 focus:ring-[#137fec]/50
              transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed
              min-h-[44px]
            `}
                        >
                            {/* Icon */}
                            <div
                                className={`
                p-2.5 rounded-lg mb-2
                ${colorClasses[bundle.colorClass]}
                group-hover:scale-110 transition-transform duration-200
              `}
                            >
                                <span className="material-symbols-outlined text-xl">
                                    {bundle.icon}
                                </span>
                            </div>

                            {/* Name */}
                            <span className="text-xs font-bold text-white text-center leading-tight">
                                {bundle.name}
                            </span>

                            {/* Amenity count badge */}
                            <span className="mt-1.5 px-2 py-0.5 rounded-full bg-[#233648] text-[10px] text-[#92adc9]">
                                {bundle.amenities.length} amenities
                            </span>

                            {/* Hover glow effect */}
                            <div className="absolute inset-0 rounded-xl bg-[#137fec]/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                            {/* Selected checkmark */}
                            {isSelected && (
                                <div className="absolute top-2 right-2 w-5 h-5 bg-[#137fec] rounded-full flex items-center justify-center">
                                    <span className="material-symbols-outlined text-white text-sm">check</span>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <p className="text-[10px] text-[#5f748a] text-center">
                Select a preset to auto-configure amenities for your lifestyle
            </p>
        </div>
    );
}
