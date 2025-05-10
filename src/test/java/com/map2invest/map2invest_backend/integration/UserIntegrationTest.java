package com.map2invest.map2invest_backend.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.map2invest.map2invest_backend.Map2investBackendApplication;
import com.map2invest.map2invest_backend.dto.CreateUserDTO;
import com.map2invest.map2invest_backend.dto.LoginRequestDTO;
import com.map2invest.map2invest_backend.dto.UpdateUserDTO;
import com.map2invest.map2invest_backend.dto.UserDTO;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = Map2investBackendApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test") // Use test profile to separate test DB
public class UserIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private User testUser;
    private final String TEST_PASSWORD = "testPassword123";

    @BeforeEach
    void setUp() {
        // Clean the DB before each test
        userRepository.deleteAll();

        // Create a test user directly in the repository
        testUser = new User();
        testUser.setFirstName("Test");
        testUser.setLastName("User");
        testUser.setEmail("test.user@example.com");
        testUser.setPassword(passwordEncoder.encode(TEST_PASSWORD));
        testUser.setRole(Role.ENTREPRISE);
        testUser = userRepository.save(testUser);
    }

    @AfterEach
    void tearDown() {
        userRepository.deleteAll();
    }

    @Test
    void register_whenValidDetails_shouldCreateUserAndReturnCreated() throws Exception {
        // Arrange
        String email = "new.user@example.com";
        CreateUserDTO newUser = new CreateUserDTO();
        newUser.setFirstName("New");
        newUser.setLastName("User");
        newUser.setEmail(email);
        newUser.setPassword("newPassword123");
        newUser.setRole(Role.INVESTISSEUR);

        // Act & Assert
        mockMvc.perform(post("/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newUser)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.firstName", is(newUser.getFirstName())))
                .andExpect(jsonPath("$.lastName", is(newUser.getLastName())))
                .andExpect(jsonPath("$.email", is(email)))
                .andExpect(jsonPath("$.role", is(newUser.getRole().name())));

        // Verify user was actually saved in the database
        assertTrue(userRepository.existsByEmail(email));
    }

    @Test
    void register_whenEmailAlreadyExists_shouldReturnBadRequest() throws Exception {
        // Arrange
        CreateUserDTO newUser = new CreateUserDTO();
        newUser.setFirstName("Duplicate");
        newUser.setLastName("Email");
        newUser.setEmail(testUser.getEmail()); // Use existing email
        newUser.setPassword("password123");
        newUser.setRole(Role.INVESTISSEUR);

        // Act & Assert
        mockMvc.perform(post("/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newUser)))
                .andExpect(status().isBadRequest());

        // Verify no additional user was created
        assertEquals(1, userRepository.count());
    }

    @Test
    void login_withValidCredentials_shouldReturnUserAndOkStatus() throws Exception {
        // Arrange
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setEmail(testUser.getEmail());
        loginRequest.setPassword(TEST_PASSWORD);

        // Act & Assert
        mockMvc.perform(post("/users/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(testUser.getId().intValue())))
                .andExpect(jsonPath("$.email", is(testUser.getEmail())));
    }

    @Test
    void login_withInvalidPassword_shouldReturnUnauthorized() throws Exception {
        // Arrange
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setEmail(testUser.getEmail());
        loginRequest.setPassword("wrongPassword");

        // Act & Assert
        mockMvc.perform(post("/users/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void login_withNonExistentEmail_shouldReturnUnauthorized() throws Exception {
        // Arrange
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setEmail("nonexistent@example.com");
        loginRequest.setPassword(TEST_PASSWORD);

        // Act & Assert
        mockMvc.perform(post("/users/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void getAllUsers_shouldReturnAllUsersAndOkStatus() throws Exception {
        // Arrange - add another user
        User secondUser = new User();
        secondUser.setFirstName("Second");
        secondUser.setLastName("User");
        secondUser.setEmail("second.user@example.com");
        secondUser.setPassword(passwordEncoder.encode("password123"));
        secondUser.setRole(Role.INVESTISSEUR);
        userRepository.save(secondUser);

        // Act & Assert
        mockMvc.perform(get("/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].email", is(testUser.getEmail())))
                .andExpect(jsonPath("$[1].email", is(secondUser.getEmail())));
    }

    @Test
    void getUserById_whenUserExists_shouldReturnUserAndOkStatus() throws Exception {
        // Act & Assert
        mockMvc.perform(get("/users/{id}", testUser.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(testUser.getId().intValue())))
                .andExpect(jsonPath("$.firstName", is(testUser.getFirstName())))
                .andExpect(jsonPath("$.lastName", is(testUser.getLastName())))
                .andExpect(jsonPath("$.email", is(testUser.getEmail())));
    }

    @Test
    void getUserById_whenUserDoesNotExist_shouldReturnNotFound() throws Exception {
        // Act & Assert
        mockMvc.perform(get("/users/{id}", 999L))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateUser_whenValidInput_shouldUpdateUserAndReturnOkStatus() throws Exception {
        // Arrange
        UpdateUserDTO updateUserDTO = new UpdateUserDTO();
        updateUserDTO.setFirstName("Updated");
        updateUserDTO.setLastName("Name");
        updateUserDTO.setEmail("updated.email@example.com");
        updateUserDTO.setPassword("newPassword123");

        // Act & Assert
        mockMvc.perform(put("/users/{id}", testUser.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateUserDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName", is(updateUserDTO.getFirstName())))
                .andExpect(jsonPath("$.lastName", is(updateUserDTO.getLastName())))
                .andExpect(jsonPath("$.email", is(updateUserDTO.getEmail())));

        // Verify changes in DB
        User updatedUser = userRepository.findById(testUser.getId()).orElseThrow();
        assertEquals(updateUserDTO.getFirstName(), updatedUser.getFirstName());
        assertEquals(updateUserDTO.getLastName(), updatedUser.getLastName());
        assertEquals(updateUserDTO.getEmail(), updatedUser.getEmail());
        assertTrue(passwordEncoder.matches(updateUserDTO.getPassword(), updatedUser.getPassword()));
    }

    @Test
    void updateUser_whenEmailExists_shouldReturnBadRequest() throws Exception {
        // Arrange - add another user
        User secondUser = new User();
        secondUser.setFirstName("Second");
        secondUser.setLastName("User");
        secondUser.setEmail("second.user@example.com");
        secondUser.setPassword(passwordEncoder.encode("password123"));
        secondUser.setRole(Role.INVESTISSEUR);
        userRepository.save(secondUser);

        UpdateUserDTO updateUserDTO = new UpdateUserDTO();
        updateUserDTO.setEmail(secondUser.getEmail()); // Try to update to an existing email

        // Act & Assert
        mockMvc.perform(put("/users/{id}", testUser.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateUserDTO)))
                .andExpect(status().isBadRequest());

        // Verify user was not updated
        User unchangedUser = userRepository.findById(testUser.getId()).orElseThrow();
        assertEquals(testUser.getEmail(), unchangedUser.getEmail());
    }

    @Test
    void updateUser_whenUserDoesNotExist_shouldReturnBadRequest() throws Exception {
        // Arrange
        UpdateUserDTO updateUserDTO = new UpdateUserDTO();
        updateUserDTO.setFirstName("Updated");

        // Act & Assert
        mockMvc.perform(put("/users/{id}", 999L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateUserDTO)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deleteUser_whenUserExists_shouldDeleteUserAndReturnNoContent() throws Exception {
        // Act & Assert
        mockMvc.perform(delete("/users/{id}", testUser.getId()))
                .andExpect(status().isNoContent());

        // Verify user was deleted from DB
        assertFalse(userRepository.existsById(testUser.getId()));
    }

    @Test
    void deleteUser_whenUserDoesNotExist_shouldReturnNotFound() throws Exception {
        // Act & Assert
        mockMvc.perform(delete("/users/{id}", 999L))
                .andExpect(status().isNotFound());
    }

    @Test
    void endToEndUserFlow_shouldSucceed() throws Exception {
        // 1. Register a new user
        CreateUserDTO newUser = new CreateUserDTO();
        newUser.setFirstName("Flow");
        newUser.setLastName("Test");
        newUser.setEmail("flow.test@example.com");
        newUser.setPassword("flowPassword123");
        newUser.setRole(Role.INVESTISSEUR);

        MvcResult registrationResult = mockMvc.perform(post("/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newUser)))
                .andExpect(status().isCreated())
                .andReturn();

        // Extract ID from registration response
        UserDTO registeredUser = objectMapper.readValue(
                registrationResult.getResponse().getContentAsString(),
                UserDTO.class
        );
        Long userId = registeredUser.getId();

        // 2. Login with the new user
        LoginRequestDTO loginRequest = new LoginRequestDTO();
        loginRequest.setEmail(newUser.getEmail());
        loginRequest.setPassword(newUser.getPassword());

        mockMvc.perform(post("/users/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk());

        // 3. Update the user's information
        UpdateUserDTO updateUser = new UpdateUserDTO();
        updateUser.setFirstName("Updated");
        updateUser.setLastName("FlowTest");
        updateUser.setEmail("updated.flow@example.com");

        mockMvc.perform(put("/users/{id}", userId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateUser)))
                .andExpect(status().isOk());

        // 4. Verify the updated user
        mockMvc.perform(get("/users/{id}", userId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName", is(updateUser.getFirstName())))
                .andExpect(jsonPath("$.email", is(updateUser.getEmail())));

        // 5. Delete the user
        mockMvc.perform(delete("/users/{id}", userId))
                .andExpect(status().isNoContent());

        // 6. Verify the user is deleted
        mockMvc.perform(get("/users/{id}", userId))
                .andExpect(status().isNotFound());
    }
}