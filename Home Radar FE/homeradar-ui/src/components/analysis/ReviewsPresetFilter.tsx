"use client";

interface ReviewsPresetFilterProps {
    value: number | undefined;
    onChange: (value: number | undefined) => void;
    disabled?: boolean;
}

/** Preset options for minimum reviews filter */
const REVIEWS_PRESETS = [
    { label: "Any", value: undefined },
    { label: "500+", value: 500 },
    { label: "1K+", value: 1000 },
    { label: "5K+", value: 5000 },
] as const;

/**
 * Reviews Preset Filter Component
 * 
 * Segmented control for selecting minimum review thresholds.
 * Replaces the number input with easy-to-click preset options.
 */
export function ReviewsPresetFilter({
    value,
    onChange,
    disabled = false,
}: ReviewsPresetFilterProps) {
    const getSelectedIndex = (): number => {
        if (value === undefined || value === 0) return 0;
        return REVIEWS_PRESETS.findIndex((preset) => preset.value === value) ?? 0;
    };

    const selectedIndex = getSelectedIndex();

    return (
        <div className="flex items-center rounded-lg bg-[#0f1721] p-0.5 gap-0.5">
            {REVIEWS_PRESETS.map((preset, index) => (
                <button
                    key={preset.label}
                    onClick={() => onChange(preset.value)}
                    disabled={disabled}
                    className={`
            flex-1 px-2 py-1.5 rounded text-[10px] font-medium
            transition-all duration-200
            min-h-[44px]
            ${selectedIndex === index
                            ? "bg-[#137fec] text-white shadow-sm"
                            : "text-[#92adc9] hover:bg-[#233648] hover:text-white"
                        }
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
                >
                    {preset.label}
                </button>
            ))}
        </div>
    );
}
