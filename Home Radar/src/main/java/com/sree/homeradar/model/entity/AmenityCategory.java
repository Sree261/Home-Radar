package com.sree.homeradar.model.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Defines an amenity category.
 * Users can create custom categories or use predefined system defaults.
 *
 * Example:
 *   name: "school"
 *   description: "Schools and educational institutions"
 *   isDefault: true
 *
 * The name maps directly to Google Places API types.
 */
@Entity
@Table(name = "amenity_categories")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AmenityCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(unique = true, nullable = false)
    private String name;  // e.g., "school", "hospital", "gym" - maps to Google Places type

    private String description;

    @Column(nullable = false)
    @Builder.Default
    private boolean isDefault = false;  // true for system-provided categories

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;  // null for system defaults
}
