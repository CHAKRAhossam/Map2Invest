package com.map2invest.map2invest_backend.security;

import org.springframework.stereotype.Service;

@Service
public class JwtService {

    // In a production app, you would implement JWT verification with Clerk's public keys
    // For now, we'll just provide a placeholder service that can be expanded later

    // Placeholder for future JWT validation logic
    public boolean validateToken(String token) {
        // In a real implementation, you would:
        // 1. Get Clerk's public key (can be cached)
        // 2. Verify the JWT signature
        // 3. Check expiration
        // 4. Validate other claims

        // For now, just check the token is not empty
        return token != null && !token.isEmpty();
    }

    // Extract claims from token for future use
    public String getClaimFromToken(String token, String claimName) {
        // Would be implemented with actual JWT parsing
        return null;
    }
}