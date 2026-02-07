package com.sree.homeradar.model.dto;

import com.sree.homeradar.model.entity.AuthProvider;
import com.sree.homeradar.model.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * User profile response DTO.
 * Structurally excludes password field - no serialization path can expose it.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileResponse {
    private Long id;
    private String email;
    private String name;
    private boolean emailVerified;
    private AuthProvider authProvider;
    private LocalDateTime createdAt;

    public static UserProfileResponse fromUser(User user) {
        return new UserProfileResponse(
            user.getId(),
            user.getEmail(),
            user.getName(),
            user.isEmailVerified(),
            user.getAuthProvider(),
            user.getCreatedAt()
        );
    }
}
