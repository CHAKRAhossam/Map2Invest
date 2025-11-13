package com.map2invest.map2invest_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class HealthCheckController {

    /**
     * Basic health check endpoint that doesn't require authentication
     */
    @GetMapping("/health-check")
    public ResponseEntity<?> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "ok");
        response.put("message", "Backend is running");
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }

    /**
     * Authentication test endpoint that requires authentication
     */
    @GetMapping("/auth-test")
    public ResponseEntity<?> authTest(@RequestHeader("X-Clerk-User-Id") String clerkId) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "authenticated");
        response.put("clerkId", clerkId);
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }
}