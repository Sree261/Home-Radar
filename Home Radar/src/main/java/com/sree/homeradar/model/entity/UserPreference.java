package com.sree.homeradar.model.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * User's preference for a specific amenity type.
 *
 * Example configuration:
 *   amenityType: "school"
 *   priority: MUST_HAVE (weight=10, dealbreaker if missing)
 *   maxDistance: 2000 (2km radius)
 *   minRating: 4.0 (only 4+ star places)
 *   minReviews: 100 (at least 100 reviews)
 *
 * SCORING:
 * ========
 * - Score based on distance (0 at maxDistance, 100 at 0m)
 * - Priority determines weight in final calculation
 * - If no place found within filters:
 *     MUST_HAVE → score=0, flagged as dealbreaker
 *     IMPORTANT → score=0, penalizes total
 *     NICE_TO_HAVE → excluded from calculation
 */
@Entity
@Table(name = "user_preferences",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "amenity_type"}))
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotBlank
    @Column(name = "amenity_type", nullable = false)
    private String amenityType;  // e.g., "school", "hospital", "gym"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Priority priority = Priority.IMPORTANT;

    @Min(100)
    @Max(50000)  // 50km max
    @Column(nullable = false)
    @Builder.Default
    private int maxDistance = 5000;  // Default 5km

    @Min(1)
    @Max(5)
    @Column
    private Double minRating;  // 1.0-5.0, null = no filter

    @Min(0)
    @Column
    private Integer minReviews;  // null = no filter

    /**
     * Get the weight for scoring (derived from priority).
     */
    public int getWeight() {
        return priority.getWeight();
    }

    /**
     * Check if missing amenity should penalize score.
     */
    public boolean shouldPenalizeIfMissing() {
        return priority.isPenalizeIfMissing();
    }
}
