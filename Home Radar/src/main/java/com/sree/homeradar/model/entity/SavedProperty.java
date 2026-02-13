package com.sree.homeradar.model.entity;

import com.sree.homeradar.model.dto.AnalysisSnapshot;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "saved_properties")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedProperty {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 500)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(name = "overall_score", nullable = false)
    private Integer overallScore;

    @Column(name = "has_dealbreakers", nullable = false)
    private Boolean hasDealbreakers;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "analysis_snapshot", columnDefinition = "jsonb")
    private AnalysisSnapshot analysisSnapshot;

    @Column(name = "analyzed_at", nullable = false)
    private LocalDateTime analyzedAt;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
