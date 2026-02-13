package com.sree.homeradar.model.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for property analysis endpoints.
 * Contains the address to analyze and optional user ID for preference lookup.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressRequest {

    @NotBlank(message = "Address is required")
    private String address;

    private Long userId;  // Optional - used to fetch user preferences
}
