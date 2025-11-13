package com.map2invest.map2invest_backend.service;

import com.map2invest.map2invest_backend.dto.entreprise.CreateEntrepriseDTO;
import com.map2invest.map2invest_backend.dto.entreprise.EntrepriseDTO;
import com.map2invest.map2invest_backend.dto.entreprise.UpdateEntrepriseDTO;
import com.map2invest.map2invest_backend.exception.ResourceNotFoundException;
import com.map2invest.map2invest_backend.model.Entreprise;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.repository.EntrepriseRepository;
import com.map2invest.map2invest_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EntrepriseService {

    private final EntrepriseRepository entrepriseRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    @Autowired
    public EntrepriseService(EntrepriseRepository entrepriseRepository,
                             UserRepository userRepository,
                             UserService userService) {
        this.entrepriseRepository = entrepriseRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    /**
     * Get all companies
     * @return List of company DTOs
     */
    public List<EntrepriseDTO> getAllEntreprises() {
        return entrepriseRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get company by ID
     * @param id Company ID
     * @return Company DTO
     * @throws ResourceNotFoundException if company not found
     */
    public EntrepriseDTO getEntrepriseById(Long id) {
        Entreprise entreprise = entrepriseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Entreprise not found with ID: " + id));
        return convertToDTO(entreprise);
    }

    /**
     * Create a new company
     * @param createDTO Company creation data
     * @return Created company DTO
     */
    @Transactional
    public EntrepriseDTO createEntreprise(CreateEntrepriseDTO createDTO) {
        // Get existing user
        User user = userRepository.findById(createDTO.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with ID: " + createDTO.getUserId())
                );

        // Verify user has correct role
        if (!user.getRole().equals(Role.ENTREPRISE)) {
            throw new IllegalArgumentException("User must have ENTREPRISE role");
        }

        // Check if user already has a company profile
        if (entrepriseRepository.existsByUser(user)) {
            throw new IllegalArgumentException("User already has a company profile");
        }

        // Create company
        Entreprise entreprise = new Entreprise();
        entreprise.setUser(user);
        entreprise.setName(createDTO.getName());
        entreprise.setRegistrationNumber(createDTO.getRegistrationNumber());
        entreprise.setPhoneNumber(createDTO.getPhoneNumber());
        entreprise.setLongitude(createDTO.getLongitude());
        entreprise.setLatitude(createDTO.getLatitude());
        entreprise.setBusinessSector(createDTO.getBusinessSector());
        entreprise.setDescription(createDTO.getDescription());
        entreprise.setProfilePicPath(createDTO.getProfilePicPath());

        Entreprise savedEntreprise = entrepriseRepository.save(entreprise);
        return convertToDTO(savedEntreprise);
    }

    /**
     * Update an existing company
     * @param id Company ID
     * @param updateDTO Update data
     * @return Updated company DTO
     * @throws ResourceNotFoundException if company not found
     */
    @Transactional
    public EntrepriseDTO updateEntreprise(Long id, UpdateEntrepriseDTO updateDTO) {
        Entreprise entreprise = entrepriseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Entreprise not found with ID: " + id));

        // Update only non-null fields
        if (updateDTO.getName() != null) {
            entreprise.setName(updateDTO.getName());
        }
        if (updateDTO.getRegistrationNumber() != null) {
            entreprise.setRegistrationNumber(updateDTO.getRegistrationNumber());
        }
        if (updateDTO.getPhoneNumber() != null) {
            entreprise.setPhoneNumber(updateDTO.getPhoneNumber());
        }
        if (updateDTO.getLongitude() != null) {
            entreprise.setLongitude(updateDTO.getLongitude());
        }
        if (updateDTO.getLatitude() != null) {
            entreprise.setLatitude(updateDTO.getLatitude());
        }
        if (updateDTO.getBusinessSector() != null) {
            entreprise.setBusinessSector(updateDTO.getBusinessSector());
        }
        if (updateDTO.getDescription() != null) {
            entreprise.setDescription(updateDTO.getDescription());
        }
        if (updateDTO.getProfilePicPath() != null) {
            entreprise.setProfilePicPath(updateDTO.getProfilePicPath());
        }

        Entreprise updatedEntreprise = entrepriseRepository.save(entreprise);
        return convertToDTO(updatedEntreprise);
    }

    /**
     * Delete a company
     * @param id Company ID
     * @throws ResourceNotFoundException if company not found
     */
    @Transactional
    public void deleteEntreprise(Long id) {
        if (!entrepriseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Entreprise not found with ID: " + id);
        }
        entrepriseRepository.deleteById(id);
    }

    /**
     * Find companies by business sector
     * @param businessSector Business sector to search for
     * @return List of matching company DTOs
     */
    public List<EntrepriseDTO> findByBusinessSector(String businessSector) {
        return entrepriseRepository.findAll().stream()
                .filter(e -> e.getBusinessSector() != null &&
                        e.getBusinessSector().contains(businessSector))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Helper method to convert Entreprise entity to DTO
     * @param entreprise The entity to convert
     * @return The converted DTO
     */
    private EntrepriseDTO convertToDTO(Entreprise entreprise) {
        EntrepriseDTO dto = new EntrepriseDTO();
        dto.setId(entreprise.getId());
        dto.setUser(com.map2invest.map2invest_backend.dto.user.UserDTO.fromEntity(entreprise.getUser()));
        dto.setName(entreprise.getName());
        dto.setRegistrationNumber(entreprise.getRegistrationNumber());
        dto.setPhoneNumber(entreprise.getPhoneNumber());
        dto.setLongitude(entreprise.getLongitude());
        dto.setLatitude(entreprise.getLatitude());
        dto.setBusinessSector(entreprise.getBusinessSector());
        dto.setDescription(entreprise.getDescription());
        dto.setProfilePicPath(entreprise.getProfilePicPath());
        return dto;
    }
}