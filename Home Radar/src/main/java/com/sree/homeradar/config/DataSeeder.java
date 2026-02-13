package com.sree.homeradar.config;

import com.sree.homeradar.model.entity.AmenityCategory;
import com.sree.homeradar.repository.AmenityCategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds the database with default data on application startup.
 *
 * Only inserts data if the tables are empty (safe for restarts).
 *
 * AMENITY CATEGORIES:
 * ===================
 * These map directly to Google Places API types.
 * See: https://developers.google.com/maps/documentation/places/web-service/place-types
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final AmenityCategoryRepository amenityCategoryRepository;

    @Override
    public void run(String... args) {
        seedAmenityCategories();
    }

    private void seedAmenityCategories() {
        if (amenityCategoryRepository.count() > 0) {
            log.info("Amenity categories already seeded, skipping...");
            return;
        }

        log.info("Seeding default amenity categories...");

        List<AmenityCategory> categories = List.of(
                // Education
                category("school", "Schools (K-12)"),
                category("primary_school", "Primary/Elementary schools"),
                category("secondary_school", "Secondary/High schools"),
                category("university", "Universities and colleges"),
                category("library", "Public libraries"),

                // Healthcare
                category("hospital", "Hospitals and emergency care"),
                category("doctor", "Doctor's offices and clinics"),
                category("dentist", "Dental clinics"),
                category("pharmacy", "Pharmacies and drugstores"),

                // Shopping
                category("supermarket", "Supermarkets and large grocery stores"),
                category("grocery_store", "Grocery and convenience stores"),
                category("shopping_mall", "Shopping malls and centers"),

                // Food & Dining
                category("restaurant", "Restaurants"),
                category("cafe", "Cafes and coffee shops"),

                // Fitness & Recreation
                category("gym", "Gyms and fitness centers"),
                category("park", "Parks and green spaces"),

                // Transportation
                category("bus_station", "Bus stations and stops"),
                category("train_station", "Train and railway stations"),
                category("subway_station", "Metro/Subway stations"),
                category("transit_station", "Public transit stations"),

                // Financial
                category("bank", "Banks"),
                category("atm", "ATMs"),

                // Services
                category("gas_station", "Gas/Petrol stations"),
                category("post_office", "Post offices"),

                // Safety
                category("police", "Police stations"),
                category("fire_station", "Fire stations"),

                // Entertainment
                category("movie_theater", "Movie theaters and cinemas")
        );

        amenityCategoryRepository.saveAll(categories);
        log.info("Seeded {} default amenity categories", categories.size());
    }

    private AmenityCategory category(String name, String description) {
        return AmenityCategory.builder()
                .name(name)
                .description(description)
                .isDefault(true)
                .createdBy(null)  // System default
                .build();
    }
}
