package com.map2invest.map2invest_backend.service;

import com.map2invest.map2invest_backend.dto.user.CreateUserDTO;
import com.map2invest.map2invest_backend.dto.user.UpdateUserDTO;
import com.map2invest.map2invest_backend.dto.user.UserDTO;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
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

    // Get full user entity (for internal use) /userService
    public Optional<User> findUserEntityById(Long id) {
        return userRepository.findById(id);
    }

    // Authenticate user /userService
    public Optional<UserDTO> authenticate(String email, String password) {
        return userRepository.findByEmail(email)
                .filter(user -> passwordEncoder.matches(password, user.getPassword()))
                .map(UserDTO::fromEntity);
    }
}