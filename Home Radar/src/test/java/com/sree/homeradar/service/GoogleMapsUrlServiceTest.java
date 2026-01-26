package com.sree.homeradar.service;

import com.sree.homeradar.model.dto.AmenityResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(MockitoExtension.class)
class GoogleMapsUrlServiceTest {

    private GoogleMapsUrlService service;

    @BeforeEach
    void setUp() {
        service = new GoogleMapsUrlService();
    }

    @Test
    void generateMapsUrl_ValidInputs_ReturnsFormattedUrl() {
        String url = service.generateMapsUrl("Starbucks", "ChIJN1t_tDeuEmsRUsoyG83frY4");

        assertThat(url).isEqualTo(
            "https://www.google.com/maps/search/?api=1&query=Starbucks&query_place_id=ChIJN1t_tDeuEmsRUsoyG83frY4"
        );
    }

    @Test
    void generateMapsUrl_NameWithSpaces_EncodesCorrectly() {
        String url = service.generateMapsUrl("Coffee Shop & Cafe", "ChIJtest123");

        assertThat(url).contains("query=Coffee+Shop+%26+Cafe");
    }

    @Test
    void generateMapsUrl_NullPlaceId_ReturnsNull() {
        String url = service.generateMapsUrl("Test", null);
        assertThat(url).isNull();
    }

    @Test
    void generateMapsUrl_BlankPlaceId_ReturnsNull() {
        String url = service.generateMapsUrl("Test", "   ");
        assertThat(url).isNull();
    }

    @Test
    void generateMapsUrl_NullName_UsesPlaceholder() {
        String url = service.generateMapsUrl(null, "ChIJtest123");
        assertThat(url).contains("query=Place");
    }

    @Test
    void addMapsUrl_EnrichesAmenityResult() {
        AmenityResult amenity = AmenityResult.builder()
            .placeId("ChIJtest123")
            .name("Test Place")
            .build();

        service.addMapsUrl(amenity);

        assertThat(amenity.getGoogleMapsUrl()).isNotNull();
        assertThat(amenity.getGoogleMapsUrl()).contains("ChIJtest123");
    }
}
