package com.map2invest.map2invest_backend.controller;

import com.map2invest.map2invest_backend.dto.user.UpdateUserDTO;
import com.map2invest.map2invest_backend.dto.user.UserDTO;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserService userService;

    /**
     * Clerk webhook endpoint to handle user creation/update events
     */
    @PostMapping("/clerk-webhook")
    public ResponseEntity<?> handleClerkWebhook(@RequestBody Map<String, Object> payload) {
        String eventType = (String) payload.get("type");
        Map<String, Object> data = (Map<String, Object>) payload.get("data");

        if (eventType == null || data == null) {
            return ResponseEntity.badRequest().body("Invalid webhook payload");
        }

        try {
            switch (eventType) {
                case "user.created":
                    handleUserCreated(data);
                    break;
                case "user.updated":
                    handleUserUpdated(data);
                    break;
                // Handle other event types as needed
            }
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error processing webhook: " + e.getMessage());
        }
    }

    /**
     * Get current user from Clerk ID
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader("X-Clerk-User-Id") String clerkId) {
        Optional<UserDTO> user = userService.findByClerkId(clerkId);

        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found"));
        }
    }

    /**
     * Register a new user from Clerk
     * This endpoint is called from the frontend when a user first signs in with Clerk
     */
    @PostMapping("/register-clerk-user")
    public ResponseEntity<?> registerClerkUser(@RequestBody Map<String, String> body,
                                               @RequestHeader("X-Clerk-User-Id") String clerkId) {
        try {
            String email = body.get("email");
            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Email is required"));
            }

            // Extract additional user information
            String firstName = body.get("firstName");
            String lastName = body.get("lastName");
            String password = body.get("password");

            // If password is not provided, use a default one
            if (password == null || password.isEmpty()) {
                password = "DefaultPassword123!";
            }

            // Create the user with all available information
            User user = userService.createUserFromClerk(clerkId, email, firstName, lastName, password);
            return ResponseEntity.ok(UserDTO.fromEntity(user));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Set user role after Clerk registration
     */
    @PostMapping("/set-role")
    public ResponseEntity<?> setUserRole(
            @RequestHeader("X-Clerk-User-Id") String clerkId,
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {

        // Log headers for debugging
        System.out.println("Received headers: " + request.getHeader("Authorization") + ", " +
                request.getHeader("X-Clerk-User-Id"));

        try {
            // Validate role
            String roleStr = body.get("role");
            if (roleStr == null || (!roleStr.equals("INVESTISSEUR") && !roleStr.equals("ENTREPRISE"))) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Invalid role"));
            }

            // Convert to enum
            Role role = Role.valueOf(roleStr);

            // Update user
            UserDTO updatedUser = userService.updateUserRole(clerkId, role);
            return ResponseEntity.ok(updatedUser);

        } catch (Exception e) {
            e.printStackTrace(); // Debug logging
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Private helper methods
    private void handleUserCreated(Map<String, Object> data) {
        String clerkId = (String) data.get("id");

        // Extract email from the data
        String email = null;
        if (data.containsKey("email_addresses") && data.get("email_addresses") instanceof Iterable) {
            Iterable<?> emailAddresses = (Iterable<?>) data.get("email_addresses");
            for (Object emailObj : emailAddresses) {
                if (emailObj instanceof Map) {
                    Map<?, ?> emailMap = (Map<?, ?>) emailObj;
                    if (emailMap.containsKey("email_address")) {
                        email = (String) emailMap.get("email_address");
                        break;
                    }
                }
            }
        }

        // Extract first name and last name
        String firstName = (String) data.get("first_name");
        String lastName = (String) data.get("last_name");

        if (clerkId != null && email != null) {
            // Create user in our system with all available information
            userService.createUserFromClerk(clerkId, email, firstName, lastName, "DefaultPassword123!");
        }
    }

    private void handleUserUpdated(Map<String, Object> data) {
        String clerkId = (String) data.get("id");
        if (clerkId == null) {
            return;
        }

        // Find the user in our database
        Optional<UserDTO> userOpt = userService.findByClerkId(clerkId);
        if (userOpt.isEmpty()) {
            // User doesn't exist in our system, handle as a creation instead
            handleUserCreated(data);
            return;
        }

        // Extract updated information
        String firstName = (String) data.get("first_name");
        String lastName = (String) data.get("last_name");

        // Extract email from the data
        String email = null;
        if (data.containsKey("email_addresses") && data.get("email_addresses") instanceof Iterable) {
            Iterable<?> emailAddresses = (Iterable<?>) data.get("email_addresses");
            for (Object emailObj : emailAddresses) {
                if (emailObj instanceof Map) {
                    Map<?, ?> emailMap = (Map<?, ?>) emailObj;
                    if (emailMap.containsKey("email_address")) {
                        email = (String) emailMap.get("email_address");
                        break;
                    }
                }
            }
        }

        // Create update DTO with the new information
        UpdateUserDTO updateUserDTO = new UpdateUserDTO();
        if (firstName != null) {
            updateUserDTO.setFirstName(firstName);
        }
        if (lastName != null) {
            updateUserDTO.setLastName(lastName);
        }
        if (email != null) {
            updateUserDTO.setEmail(email);
        }

        // Update the user
        userService.updateUser(userOpt.get().getId(), updateUserDTO);
    }
}
