package com.sree.homeradar.model.entity;

/**
 * Priority level for user amenity preferences.
 *
 * Determines:
 * 1. Weight in final score calculation
 * 2. How missing amenities are handled
 *
 * MUST_HAVE:     Critical - absence is a dealbreaker
 * IMPORTANT:     Significant - absence hurts score
 * NICE_TO_HAVE:  Optional - excluded from score if missing
 */
public enum Priority {

    MUST_HAVE(10, true, "Dealbreaker if missing"),
    IMPORTANT(7, true, "Significantly impacts score"),
    NICE_TO_HAVE(3, false, "Bonus if present, ignored if missing");

    private final int weight;
    private final boolean penalizeIfMissing;
    private final String description;

    Priority(int weight, boolean penalizeIfMissing, String description) {
        this.weight = weight;
        this.penalizeIfMissing = penalizeIfMissing;
        this.description = description;
    }

    public int getWeight() {
        return weight;
    }

    public boolean isPenalizeIfMissing() {
        return penalizeIfMissing;
    }

    public String getDescription() {
        return description;
    }
}
