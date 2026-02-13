package com.sree.homeradar.repository;

import com.sree.homeradar.model.entity.SavedProperty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedPropertyRepository extends JpaRepository<SavedProperty, Long> {

    List<SavedProperty> findByUserIdOrderByCreatedAtDesc(Long userId);

    Long countByUserId(Long userId);

    boolean existsByUserIdAndAddress(Long userId, String address);

    Optional<SavedProperty> findByIdAndUserId(Long id, Long userId);
}
