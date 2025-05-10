package com.map2invest.map2invest_backend.unit.service;

import com.map2invest.map2invest_backend.dto.CreateUserDTO;
import com.map2invest.map2invest_backend.dto.UpdateUserDTO;
import com.map2invest.map2invest_backend.dto.UserDTO;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.repository.UserRepository;
import com.map2invest.map2invest_backend.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private BCryptPasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User user1;
    private User user2;
    private CreateUserDTO createUserDTO;
    private UpdateUserDTO updateUserDTO;

    @BeforeEach
    void setUp() {
        // Initialize test data
        user1 = new User();
        user1.setId(1L);
        user1.setFirstName("John");
        user1.setLastName("Doe");
        user1.setEmail("john.doe@example.com");
        user1.setPassword("encodedPassword1");
        user1.setRole(Role.ENTREPRISE);

        user2 = new User();
        user2.setId(2L);
        user2.setFirstName("Jane");
        user2.setLastName("Smith");
        user2.setEmail("jane.smith@example.com");
        user2.setPassword("encodedPassword2");
        user2.setRole(Role.INVESTISSEUR);

        createUserDTO = new CreateUserDTO();
        createUserDTO.setFirstName("John");
        createUserDTO.setLastName("Doe");
        createUserDTO.setEmail("john.doe@example.com");
        createUserDTO.setPassword("password123");
        createUserDTO.setRole(Role.ENTREPRISE);

        updateUserDTO = new UpdateUserDTO();
        updateUserDTO.setFirstName("Johnathan");
        updateUserDTO.setLastName("Doe");
        updateUserDTO.setEmail("johnathan.doe@example.com");
        updateUserDTO.setPassword("newPassword123");
    }

    @Test
    void createUser_whenValidInput_shouldReturnUserDTO() {
        // Arrange
        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(user1);

        // Act
        UserDTO result = userService.createUser(createUserDTO);

        // Assert
        assertNotNull(result);
        assertEquals(user1.getId(), result.getId());
        assertEquals(user1.getFirstName(), result.getFirstName());
        assertEquals(user1.getLastName(), result.getLastName());
        assertEquals(user1.getEmail(), result.getEmail());
        assertEquals(user1.getRole(), result.getRole());

        verify(userRepository, times(1)).existsByEmail(createUserDTO.getEmail());
        verify(passwordEncoder, times(1)).encode(createUserDTO.getPassword());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void createUser_whenEmailExists_shouldThrowException() {
        // Arrange
        when(userRepository.existsByEmail(anyString())).thenReturn(true);

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            userService.createUser(createUserDTO);
        });

        assertEquals("Email is already in use", exception.getMessage());
        verify(userRepository, times(1)).existsByEmail(createUserDTO.getEmail());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void loginUser_whenValidCredentials_shouldReturnUserDTO() {
        // Arrange
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(user1));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);

        // Act
        Optional<UserDTO> result = userService.loginUser(user1.getEmail(), "password123");

        // Assert
        assertTrue(result.isPresent());
        assertEquals(user1.getId(), result.get().getId());
        verify(userRepository, times(1)).findByEmail(user1.getEmail());
        verify(passwordEncoder, times(1)).matches("password123", user1.getPassword());
    }

    @Test
    void loginUser_whenInvalidPassword_shouldReturnEmpty() {
        // Arrange
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(user1));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(false);

        // Act
        Optional<UserDTO> result = userService.loginUser(user1.getEmail(), "wrongPassword");

        // Assert
        assertFalse(result.isPresent());
        verify(passwordEncoder, times(1)).matches("wrongPassword", user1.getPassword());
    }

    @Test
    void updateUser_whenValidInput_shouldReturnUpdatedUserDTO() {
        // Arrange
        when(userRepository.findById(anyLong())).thenReturn(Optional.of(user1));
        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("newEncodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(user1);

        // Act
        UserDTO result = userService.updateUser(1L, updateUserDTO);

        // Assert
        assertNotNull(result);
        assertEquals(updateUserDTO.getFirstName(), user1.getFirstName());
        assertEquals(updateUserDTO.getLastName(), user1.getLastName());
        assertEquals(updateUserDTO.getEmail(), user1.getEmail());
        verify(userRepository, times(1)).save(user1);
    }

    @Test
    void updateUser_whenUserNotFound_shouldThrowException() {
        // Arrange
        when(userRepository.findById(anyLong())).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            userService.updateUser(1L, updateUserDTO);
        });

        assertEquals("User not found", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updateUser_whenEmailExists_shouldThrowException() {
        // Arrange
        when(userRepository.findById(anyLong())).thenReturn(Optional.of(user1));
        when(userRepository.existsByEmail(anyString())).thenReturn(true);

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            userService.updateUser(1L, updateUserDTO);
        });

        assertEquals("Email is already in use", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void getAllUsers_shouldReturnListOfUserDTOs() {
        // Arrange
        List<User> users = Arrays.asList(user1, user2);
        when(userRepository.findAll()).thenReturn(users);

        // Act
        List<UserDTO> result = userService.getAllUsers();

        // Assert
        assertEquals(2, result.size());
        verify(userRepository, times(1)).findAll();
    }

    @Test
    void findById_whenUserExists_shouldReturnUserDTO() {
        // Arrange
        when(userRepository.findById(anyLong())).thenReturn(Optional.of(user1));

        // Act
        Optional<UserDTO> result = userService.findById(1L);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(user1.getId(), result.get().getId());
        verify(userRepository, times(1)).findById(1L);
    }

    @Test
    void findById_whenUserNotExists_shouldReturnEmpty() {
        // Arrange
        when(userRepository.findById(anyLong())).thenReturn(Optional.empty());

        // Act
        Optional<UserDTO> result = userService.findById(1L);

        // Assert
        assertFalse(result.isPresent());
    }

    @Test
    void deleteUser_whenUserExists_shouldDeleteUser() {
        // Arrange
        when(userRepository.existsById(anyLong())).thenReturn(true);
        doNothing().when(userRepository).deleteById(anyLong());

        // Act
        userService.deleteUser(1L);

        // Assert
        verify(userRepository, times(1)).existsById(1L);
        verify(userRepository, times(1)).deleteById(1L);
    }

    @Test
    void deleteUser_whenUserNotExists_shouldThrowException() {
        // Arrange
        when(userRepository.existsById(anyLong())).thenReturn(false);

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            userService.deleteUser(1L);
        });

        assertEquals("User not found with ID: 1", exception.getMessage());
        verify(userRepository, never()).deleteById(anyLong());
    }

    @Test
    void authenticate_whenValidCredentials_shouldReturnUserDTO() {
        // Arrange
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(user1));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);

        // Act
        Optional<UserDTO> result = userService.authenticate(user1.getEmail(), "password123");

        // Assert
        assertTrue(result.isPresent());
        assertEquals(user1.getId(), result.get().getId());
        verify(passwordEncoder, times(1)).matches("password123", user1.getPassword());
    }
}