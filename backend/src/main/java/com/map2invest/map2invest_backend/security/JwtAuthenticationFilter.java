package com.map2invest.map2invest_backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // Extract JWT token from the Authorization header
        String authHeader = request.getHeader("Authorization");
        String clerkUserId = request.getHeader("X-Clerk-User-Id");

        // If no auth header or no Clerk user ID, continue to the next filter
        if (authHeader == null || !authHeader.startsWith("Bearer ") || clerkUserId == null) {
            filterChain.doFilter(request, response);
            return;
        }

        // Extract the token
        String token = authHeader.substring(7);

        try {
            // Validate JWT token (in a production app, you would verify the token with Clerk's public key)
            // For now, we'll trust the presence of a token and the X-Clerk-User-Id header
            if (token != null && !token.isEmpty()) {
                // Set the authentication in the context
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        clerkUserId, // principal (user identifier)
                        null, // credentials (not needed here)
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER")) // default role
                );

                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        } catch (Exception e) {
            logger.error("Could not authenticate user", e);
            // Don't set the authentication in case of error
        }

        filterChain.doFilter(request, response);
    }
}