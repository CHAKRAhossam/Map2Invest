package com.map2invest.map2invest_backend.service;

import com.map2invest.map2invest_backend.dto.user.CreateUserDTO;
import com.map2invest.map2invest_backend.dto.user.UpdateUserDTO;
import com.map2invest.map2invest_backend.dto.user.UserDTO;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    // Create User
    public UserDTO createUser(CreateUserDTO createUserDTO) {
        // Check if email is already in use
        if (userRepository.existsByEmail(createUserDTO.getEmail())) {
            throw new RuntimeException("Email is already in use");
        }

        User user = new User();
        user.setFirstName(createUserDTO.getFirstName());
        user.setLastName(createUserDTO.getLastName());
        user.setEmail(createUserDTO.getEmail());
        user.setPassword(passwordEncoder.encode(createUserDTO.getPassword())); // Encode password
        user.setRole(createUserDTO.getRole());

        User savedUser = userRepository.save(user);
        return UserDTO.fromEntity(savedUser);
    }

    // Create User from Clerk - original method for backward compatibility
    public User createUserFromClerk(String clerkId, String email) {
        // Call the expanded method with default values
        return createUserFromClerk(clerkId, email, null, null, "DefaultPassword123!");
    }

    // Create User from Clerk - expanded method with all parameters
    public User createUserFromClerk(String clerkId, String email, String firstName, String lastName, String password) {
        System.out.println("Attempting to create user with clerkId: " + clerkId + " and email: " + email);

        // Check if user already exists by clerk ID
        Optional<User> existingUserByClerkId = userRepository.findByClerkId(clerkId);
        if (existingUserByClerkId.isPresent()) {
            System.out.println("User already exists with clerkId: " + clerkId);
            return existingUserByClerkId.get();
        }

        // Check if user exists by email (could be pre-registered)
        Optional<User> existingUserByEmail = userRepository.findByEmail(email);
        if (existingUserByEmail.isPresent()) {
            User existingUser = existingUserByEmail.get();

            // If the user doesn't have a clerkId, update it
            if (existingUser.getClerkId() == null || existingUser.getClerkId().isEmpty()) {
                existingUser.setClerkId(clerkId);
                System.out.println("Updating existing user with email " + email + " to add clerkId: " + clerkId);
            } else if (!existingUser.getClerkId().equals(clerkId)) {
                // User has a different clerkId - this is unusual but we'll update it to avoid duplicate email issues
                System.out.println("WARNING: User with email " + email + " exists but has different clerkId: "
                        + existingUser.getClerkId() + " vs new: " + clerkId);
                System.out.println("Updating user with existing email to use new clerkId");
                existingUser.setClerkId(clerkId);
            }

            // Update other fields if provided
            if (firstName != null && !firstName.isEmpty()) {
                existingUser.setFirstName(firstName);
            }
            if (lastName != null) {
                existingUser.setLastName(lastName);
            }

            return userRepository.save(existingUser);
        }

        // Create new user
        System.out.println("Creating new user with clerkId: " + clerkId + " and email: " + email);
        User user = new User();

        // Use provided first and last name, or parse from email if not provided
        user.setFirstName(firstName != null && !firstName.isEmpty() ? firstName : email.split("@")[0]);
        user.setLastName(lastName != null ? lastName : "");
        user.setEmail(email);
        user.setClerkId(clerkId);

        // Use the password provided from the signup form
        user.setPassword(passwordEncoder.encode(password));

        // Set a default role since role cannot be null in the database
        // Assuming 'Role' is an enum with at least one value, like USER or INVESTOR
        // You'll need to use an appropriate value from your Role enum
        user.setRole(Role.INVESTISSEUR); // Update this with an actual role from your enum

        return userRepository.save(user);
    }

    // Link existing user with Clerk
    public UserDTO linkUserToClerk(Long userId, String clerkId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setClerkId(clerkId);
        User savedUser = userRepository.save(user);
        return UserDTO.fromEntity(savedUser);
    }

    public Optional<UserDTO> findByClerkId(String clerkId) {
        System.out.println("Looking for user with clerkId: " + clerkId);
        return userRepository.findByClerkId(clerkId)
                .map(user -> {
                    System.out.println("Found user: " + user.getEmail());
                    return UserDTO.fromEntity(user);
                });
    }

    public Optional<UserDTO> loginUser(String email, String password) {
        return userRepository.findByEmail(email)
                .filter(user -> passwordEncoder.matches(password, user.getPassword()))
                .map(UserDTO::fromEntity);
    }

    // Update User
    public UserDTO updateUser(Long id, UpdateUserDTO updateUserDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if email is being changed and if it's already in use
        if (updateUserDTO.getEmail() != null && !updateUserDTO.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(updateUserDTO.getEmail())) {
                throw new RuntimeException("Email is already in use");
            }
            user.setEmail(updateUserDTO.getEmail());
        }

        // Update fields if provided
        if (updateUserDTO.getFirstName() != null) {
            user.setFirstName(updateUserDTO.getFirstName());
        }

        if (updateUserDTO.getLastName() != null) {
            user.setLastName(updateUserDTO.getLastName());
        }

        if (updateUserDTO.getPassword() != null && !updateUserDTO.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(updateUserDTO.getPassword())); // Encode password if provided
        }

        User updatedUser = userRepository.save(user);
        return UserDTO.fromEntity(updatedUser);
    }

    // Get all users
    public List<UserDTO> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users.stream()
                .map(UserDTO::fromEntity)
                .collect(Collectors.toList());
    }

    // Find user by ID
    public Optional<UserDTO> findById(Long id) {
        return userRepository.findById(id)
                .map(UserDTO::fromEntity);
    }

    // Find user by email
    public Optional<UserDTO> findByEmail(String email) {
        return userRepository.findByEmail(email)
                .map(UserDTO::fromEntity);
    }

    // Delete a user
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found with ID: " + id);
        }
        userRepository.deleteById(id);
    }

    // Get full user entity (for internal use)
    public Optional<User> findUserEntityById(Long id) {
        return userRepository.findById(id);
    }

    // Authenticate user
    public Optional<UserDTO> authenticate(String email, String password) {
        return userRepository.findByEmail(email)
                .filter(user -> passwordEncoder.matches(password, user.getPassword()))
                .map(UserDTO::fromEntity);
    }

    public UserDTO updateUserRole(String clerkId, Role role) {
        System.out.println("Updating role for user with clerkId: " + clerkId + " to role: " + role);

        User user = userRepository.findByClerkId(clerkId)
                .orElseThrow(() -> new RuntimeException("User not found with clerkId: " + clerkId));

        // Validate role transition if needed
        if (user.getRole() != null && user.getRole() != role) {
            // For now, we allow any role change
            System.out.println("Changing role from " + user.getRole() + " to " + role);
        }

        user.setRole(role);
        User savedUser = userRepository.save(user);

        System.out.println("User role updated successfully to: " + savedUser.getRole());
        return UserDTO.fromEntity(savedUser);
    }
}
