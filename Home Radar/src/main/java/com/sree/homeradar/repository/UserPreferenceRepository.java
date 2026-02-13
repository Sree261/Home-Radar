package com.sree.homeradar.repository;

import com.sree.homeradar.model.entity.UserPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPreferenceRepository extends JpaRepository<UserPreference, Long> {

    List<UserPreference> findByUserId(Long userId);

    void deleteByUserId(Long userId);

    void deleteByUserIdAndAmenityType(Long userId, String amenityType);

    Optional<UserPreference> findByUserIdAndAmenityType(Long userId, String amenityType);
}
