package com.sree.homeradar.repository;

import com.sree.homeradar.model.entity.AmenityCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AmenityCategoryRepository extends JpaRepository<AmenityCategory, Long> {

    Optional<AmenityCategory> findByName(String name);

    List<AmenityCategory> findByIsDefaultTrue();

    List<AmenityCategory> findByCreatedById(Long userId);

    boolean existsByName(String name);
}
