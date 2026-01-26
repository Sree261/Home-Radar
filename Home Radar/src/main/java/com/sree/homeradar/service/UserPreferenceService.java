package com.sree.homeradar.service;

import com.sree.homeradar.model.dto.PreferenceBatchRequest;
import com.sree.homeradar.model.entity.User;
import com.sree.homeradar.model.entity.UserPreference;
import com.sree.homeradar.repository.UserPreferenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserPreferenceService {

    private final UserPreferenceRepository userPreferenceRepository;

    public List<UserPreference> findAll() {
        return userPreferenceRepository.findAll();
    }

    public Optional<UserPreference> findById(Long id) {
        return userPreferenceRepository.findById(id);
    }

    public List<UserPreference> findByUserId(Long userId) {
        return userPreferenceRepository.findByUserId(userId);
    }

    @Transactional
    public UserPreference create(UserPreference preference) {
        return userPreferenceRepository.save(preference);
    }

    @Transactional
    public UserPreference update(Long id, UserPreference updatedPreference) {
        return userPreferenceRepository.findById(id)
                .map(pref -> {
                    pref.setAmenityType(updatedPreference.getAmenityType());
                    pref.setPriority(updatedPreference.getPriority());
                    pref.setMaxDistance(updatedPreference.getMaxDistance());
                    pref.setMinRating(updatedPreference.getMinRating());
                    pref.setMinReviews(updatedPreference.getMinReviews());
                    return userPreferenceRepository.save(pref);
                })
                .orElseThrow(() -> new RuntimeException("UserPreference not found with id: " + id));
    }

    @Transactional
    public void delete(Long id) {
        userPreferenceRepository.deleteById(id);
    }

    @Transactional
    public void deleteByUserId(Long userId) {
        userPreferenceRepository.deleteByUserId(userId);
    }

    /**
     * Save or update multiple preferences for a user.
     * Uses upsert semantics: existing preferences are updated, new ones created.
     *
     * @param user The authenticated user
     * @param inputs List of preference items to save
     * @return List of saved preferences
     */
    @Transactional
    public List<UserPreference> saveAllForUser(User user, List<PreferenceBatchRequest.PreferenceItem> inputs) {
        // Fetch existing preferences for this user
        Map<String, UserPreference> existing = userPreferenceRepository
            .findByUserId(user.getId())
            .stream()
            .collect(Collectors.toMap(
                UserPreference::getAmenityType,
                Function.identity()
            ));

        // Map inputs to entities (update existing or create new)
        List<UserPreference> toSave = inputs.stream()
            .map(input -> {
                UserPreference pref = existing.getOrDefault(
                    input.getAmenityType(),
                    UserPreference.builder()
                        .user(user)
                        .amenityType(input.getAmenityType())
                        .build()
                );
                // Update fields
                pref.setPriority(input.getPriority());
                pref.setMaxDistance(input.getMaxDistance() != null ? input.getMaxDistance() : 5000);
                pref.setMinRating(input.getMinRating());
                pref.setMinReviews(input.getMinReviews());
                return pref;
            })
            .toList();

        return userPreferenceRepository.saveAll(toSave);
    }
}
