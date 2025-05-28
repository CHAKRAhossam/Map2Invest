package com.map2invest.map2invest_backend.unit.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.map2invest.map2invest_backend.controller.UserController;
import com.map2invest.map2invest_backend.dto.user.*;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean; // Changed from @Mock
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.hasSize;

@WebMvcTest(UserController.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean // Changed from @Mock to @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    private UserDTO userDTO1;
    private UserDTO userDTO2;
    private CreateUserDTO createUserDTO;
    private UpdateUserDTO updateUserDTO;
    private LoginRequestDTO loginRequestDTO;

    @BeforeEach
    void setUp() {
        // Initialize UserDTO with firstName and lastName
        userDTO1 = new UserDTO();
        userDTO1.setId(1L);
        userDTO1.setFirstName("John");
        userDTO1.setLastName("Doe");
        userDTO1.setEmail("john.doe@example.com");
        userDTO1.setRole(Role.ENTREPRISE);

        userDTO2 = new UserDTO();
        userDTO2.setId(2L);
        userDTO2.setFirstName("Jane");
        userDTO2.setLastName("Smith");
        userDTO2.setEmail("jane.smith@example.com");
        userDTO2.setRole(Role.INVESTISSEUR);

        createUserDTO = new CreateUserDTO();
        createUserDTO.setFirstName("John");
        createUserDTO.setLastName("Doe");
        createUserDTO.setEmail("john.doe@example.com");
        createUserDTO.setPassword("password123");
        createUserDTO.setRole(Role.INVESTISSEUR);

        updateUserDTO = new UpdateUserDTO();
        updateUserDTO.setFirstName("Johnathan");
        updateUserDTO.setLastName("Doe");
        updateUserDTO.setEmail("johnathan.doe@example.com");
        updateUserDTO.setPassword("newPassword123");

        loginRequestDTO = new LoginRequestDTO();
        loginRequestDTO.setEmail("john.doe@example.com");
        loginRequestDTO.setPassword("password123");
    }

    @Test
    void registerUser_whenValidInput_shouldReturnCreatedUser() throws Exception {
        when(userService.createUser(any(CreateUserDTO.class))).thenReturn(userDTO1);

        ResultActions resultActions = mockMvc.perform(post("/users/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createUserDTO)));

        resultActions.andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(userDTO1.getId().intValue())))
                .andExpect(jsonPath("$.firstName", is(userDTO1.getFirstName())))
                .andExpect(jsonPath("$.lastName", is(userDTO1.getLastName())))
                .andExpect(jsonPath("$.email", is(userDTO1.getEmail())))
                .andExpect(jsonPath("$.role", is(userDTO1.getRole().name())));

        verify(userService, times(1)).createUser(any(CreateUserDTO.class));
    }

    @Test
    void registerUser_whenServiceThrowsRuntimeException_shouldReturnBadRequest() throws Exception {
        when(userService.createUser(any(CreateUserDTO.class))).thenThrow(new RuntimeException("Email already exists"));

        ResultActions resultActions = mockMvc.perform(post("/users/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createUserDTO)));

        resultActions.andExpect(status().isBadRequest());
        verify(userService, times(1)).createUser(any(CreateUserDTO.class));
    }

    @Test
    void loginUser_whenValidCredentials_shouldReturnUserAndOk() throws Exception {
        when(userService.authenticate(anyString(), anyString())).thenReturn(Optional.of(userDTO1));

        ResultActions resultActions = mockMvc.perform(post("/users/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequestDTO)));

        resultActions.andExpect(status().isOk())
                .andExpected(jsonPath("$.email", is(userDTO1.getEmail())));
        verify(userService, times(1)).authenticate(loginRequestDTO.getEmail(), loginRequestDTO.getPassword());
    }

    @Test
    void loginUser_whenInvalidCredentials_shouldReturnUnauthorized() throws Exception {
        when(userService.authenticate(anyString(), anyString())).thenReturn(Optional.empty());

        ResultActions resultActions = mockMvc.perform(post("/users/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequestDTO)));

        resultActions.andExpect(status().isUnauthorized());
        verify(userService, times(1)).authenticate(loginRequestDTO.getEmail(), loginRequestDTO.getPassword());
    }

    @Test
    void getAllUsers_shouldReturnListOfUsersAndOk() throws Exception {
        List<UserDTO> users = Arrays.asList(userDTO1, userDTO2);
        when(userService.getAllUsers()).thenReturn(users);

        ResultActions resultActions = mockMvc.perform(get("/users")
                .contentType(MediaType.APPLICATION_JSON));

        resultActions.andExpect(status().isOk())
                .andExpected(jsonPath("$", hasSize(2)))
                .andExpected(jsonPath("$[0].firstName", is(userDTO1.getFirstName())))
                .andExpected(jsonPath("$[1].firstName", is(userDTO2.getFirstName())));
        verify(userService, times(1)).getAllUsers();
    }

    @Test
    void getUserById_whenUserExists_shouldReturnUserAndOk() throws Exception {
        Long userId = 1L;
        when(userService.findById(userId)).thenReturn(Optional.of(userDTO1));

        ResultActions resultActions = mockMvc.perform(get("/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON));

        resultActions.andExpect(status().isOk())
                .andExpected(jsonPath("$.id", is(userDTO1.getId().intValue())))
                .andExpected(jsonPath("$.firstName", is(userDTO1.getFirstName())))
                .andExpected(jsonPath("$.lastName", is(userDTO1.getLastName())));
        verify(userService, times(1)).findById(userId);
    }

    @Test
    void getUserById_whenUserDoesNotExist_shouldReturnNotFound() throws Exception {
        Long userId = 3L;
        when(userService.findById(userId)).thenReturn(Optional.empty());

        ResultActions resultActions = mockMvc.perform(get("/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON));

        resultActions.andExpect(status().isNotFound());
        verify(userService, times(1)).findById(userId);
    }

    @Test
    void updateUser_whenValidInputAndUserExists_shouldReturnUpdatedUserAndOk() throws Exception {
        Long userId = 1L;
        UserDTO updatedUserResponse = new UserDTO();
        updatedUserResponse.setId(userId);
        updatedUserResponse.setFirstName(updateUserDTO.getFirstName());
        updatedUserResponse.setLastName(updateUserDTO.getLastName());
        updatedUserResponse.setEmail(updateUserDTO.getEmail());
        updatedUserResponse.setRole(Role.ENTREPRISE); // Role shouldn't change in update

        when(userService.updateUser(eq(userId), any(UpdateUserDTO.class))).thenReturn(updatedUserResponse);

        ResultActions resultActions = mockMvc.perform(put("/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateUserDTO)));

        resultActions.andExpect(status().isOk())
                .andExpected(jsonPath("$.firstName", is(updateUserDTO.getFirstName())))
                .andExpected(jsonPath("$.lastName", is(updateUserDTO.getLastName())))
                .andExpected(jsonPath("$.email", is(updateUserDTO.getEmail())));
        verify(userService, times(1)).updateUser(eq(userId), any(UpdateUserDTO.class));
    }

    @Test
    void updateUser_whenServiceThrowsRuntimeException_shouldReturnBadRequest() throws Exception {
        Long userId = 1L;
        when(userService.updateUser(eq(userId), any(UpdateUserDTO.class))).thenThrow(new RuntimeException("Update failed"));

        ResultActions resultActions = mockMvc.perform(put("/users/{id}", userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateUserDTO)));

        resultActions.andExpect(status().isBadRequest());
        verify(userService, times(1)).updateUser(eq(userId), any(UpdateUserDTO.class));
    }

    @Test
    void deleteUser_whenUserExists_shouldReturnNoContent() throws Exception {
        Long userId = 1L;
        doNothing().when(userService).deleteUser(userId);

        ResultActions resultActions = mockMvc.perform(delete("/users/{id}", userId));

        resultActions.andExpect(status().isNoContent());
        verify(userService, times(1)).deleteUser(userId);
    }

    @Test
    void deleteUser_whenUserDoesNotExist_shouldReturnNotFound() throws Exception {
        Long userId = 3L;
        doThrow(new RuntimeException("User not found to delete")).when(userService).deleteUser(userId);

        ResultActions resultActions = mockMvc.perform(delete("/users/{id}", userId));

        resultActions.andExpect(status().isNotFound());
        verify(userService, times(1)).deleteUser(userId);
    }
}