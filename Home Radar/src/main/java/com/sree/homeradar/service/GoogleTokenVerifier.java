package com.sree.homeradar.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Collections;

/**
 * Service for verifying Google ID tokens.
 *
 * This service validates ID tokens received from the frontend after
 * the user authenticates with Google Identity Services.
 *
 * Verification includes:
 * - Signature verification (token was issued by Google)
 * - Audience verification (token was issued for our client ID)
 * - Expiration check (token is still valid)
 *
 * The verified payload contains user information:
 * - sub: Google user ID (unique identifier)
 * - email: User's email address
 * - email_verified: Whether Google verified the email
 * - name: User's full name
 * - picture: Profile picture URL
 */
@Slf4j
@Service
public class GoogleTokenVerifier {

    private final GoogleIdTokenVerifier verifier;

    public GoogleTokenVerifier(@Value("${google.oauth.client-id}") String clientId) {
        this.verifier = new GoogleIdTokenVerifier.Builder(
                new NetHttpTransport(),
                GsonFactory.getDefaultInstance())
                .setAudience(Collections.singletonList(clientId))
                .build();

        log.info("GoogleTokenVerifier initialized with client ID: {}...{}",
                clientId.substring(0, Math.min(10, clientId.length())),
                clientId.length() > 10 ? "***" : "");
    }

    /**
     * Verify a Google ID token and extract the payload.
     *
     * @param idTokenString The ID token string from the frontend
     * @return The verified token payload containing user information
     * @throws RuntimeException if the token is invalid
     */
    public GoogleIdToken.Payload verify(String idTokenString) {
        try {
            log.debug("Verifying Google ID token");

            GoogleIdToken idToken = verifier.verify(idTokenString);

            if (idToken == null) {
                log.error("Invalid Google ID token - verification failed");
                throw new RuntimeException("Invalid Google ID token");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();
            log.info("Successfully verified Google ID token for user: {}", payload.getEmail());

            return payload;

        } catch (GeneralSecurityException e) {
            log.error("Security exception while verifying Google ID token: {}", e.getMessage());
            throw new RuntimeException("Security error verifying Google ID token", e);
        } catch (IOException e) {
            log.error("IO exception while verifying Google ID token: {}", e.getMessage());
            throw new RuntimeException("Error verifying Google ID token", e);
        }
    }
}
