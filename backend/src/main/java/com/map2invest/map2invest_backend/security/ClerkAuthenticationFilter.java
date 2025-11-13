package com.map2invest.map2invest_backend.security;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;
import com.map2invest.map2invest_backend.dto.user.UserDTO;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.service.UserService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Optional;

public class ClerkAuthenticationFilter extends OncePerRequestFilter {

    @Value("${clerk.jwt.public-key}")
    private String clerkPublicKey;

    private final UserService userService;
    private final JwtService jwtService;

    public ClerkAuthenticationFilter(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String authorizationHeader = request.getHeader("Authorization");
        String clerkUserId = request.getHeader("X-Clerk-User-Id");

        // If headers not present, continue to the next filter
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ") || clerkUserId == null) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String token = authorizationHeader.substring("Bearer ".length());

            // For development - we'll simply trust the X-Clerk-User-Id header
            // In production, you'd validate the JWT properly with Clerk's public key
            boolean isValid = jwtService.validateToken(token);

            if (!isValid) {
                throw new RuntimeException("Invalid token");
            }

            // For debugging
            System.out.println("Processing auth for Clerk user: " + clerkUserId);

            // We'll trust the user ID from the header for now
            // In production, you'd extract this from the verified JWT
            String userId = clerkUserId;

            Collection<SimpleGrantedAuthority> authorities = new ArrayList<>();

            // Get user from database if possible to get role information
            Optional<User> userOpt = userService.findByClerkId(userId)
                    .map(UserDTO::toEntity);

            if (userOpt.isPresent() && userOpt.get().getRole() != null) {
                User user = userOpt.get();
                authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
            } else {
                // Default authority
                authorities.add(new SimpleGrantedAuthority("ROLE_USER"));
            }

            UsernamePasswordAuthenticationToken authenticationToken =
                    new UsernamePasswordAuthenticationToken(userId, null, authorities);

            SecurityContextHolder.getContext().setAuthentication(authenticationToken);

        } catch (Exception e) {
            System.err.println("Authentication error: " + e.getMessage());
            e.printStackTrace();
            response.setHeader("error", e.getMessage());
            response.sendError(HttpServletResponse.SC_FORBIDDEN);
            return;
        }

        filterChain.doFilter(request, response);
    }
}