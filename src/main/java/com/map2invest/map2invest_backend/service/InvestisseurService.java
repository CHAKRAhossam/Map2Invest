package com.map2invest.map2invest_backend.service;

import com.map2invest.map2invest_backend.dto.CreateInvestisseurDTO;
import com.map2invest.map2invest_backend.dto.InvestisseurDTO;
import com.map2invest.map2invest_backend.dto.UpdateInvestisseurDTO;
import com.map2invest.map2invest_backend.dto.UserDTO;
import com.map2invest.map2invest_backend.exception.ResourceNotFoundException;
import com.map2invest.map2invest_backend.model.Investisseur;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.repository.InvestisseurRepository;
import com.map2invest.map2invest_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class InvestisseurService {

    private final InvestisseurRepository investisseurRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    @Autowired
    public InvestisseurService(InvestisseurRepository investisseurRepository,
                               UserRepository userRepository,
                               UserService userService) {
        this.investisseurRepository = investisseurRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    /**
     * Get all investors
     * @return List of investor DTOs
     */
    public List<InvestisseurDTO> getAllInvestisseurs() {
        return investisseurRepository.findAll().stream()
                .map(InvestisseurDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Get investor by ID
     * @param id Investor ID
     * @return Investor DTO
     * @throws ResourceNotFoundException if investor not found
     */
    public InvestisseurDTO getInvestisseurById(Long id) {
        Investisseur investisseur = investisseurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Investisseur not found with ID: " + id));
        return InvestisseurDTO.fromEntity(investisseur);
    }

    /**
     * Create a new investor
     * @param createDTO Investor creation data
     * @return Created investor DTO
     */
    @Transactional
    public InvestisseurDTO createInvestisseur(CreateInvestisseurDTO createDTO) {
        // Get existing user
        User user = userRepository.findById(createDTO.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with ID: " + createDTO.getUserId())
                );

        // Verify user has correct role
        if (!user.getRole().equals(Role.INVESTISSEUR)) {
            throw new IllegalArgumentException("User must have INVESTISSEUR role");
        }

        // Check if user already has an investor profile
        if (investisseurRepository.existsByUser(user)) {
            throw new IllegalArgumentException("User already has an investor profile");
        }

        // Create investor
        Investisseur investisseur = new Investisseur();
        investisseur.setUser(user);
        investisseur.setName(createDTO.getName());
        investisseur.setPhoneNumber(createDTO.getPhoneNumber());
        investisseur.setLongitude(createDTO.getLongitude());
        investisseur.setLatitude(createDTO.getLatitude());
        investisseur.setTypeOfInvestments(createDTO.getTypeOfInvestments());
        investisseur.setBudget(createDTO.getBudget());
        investisseur.setDescription(createDTO.getDescription());
        investisseur.setProfilePicPath(createDTO.getProfilePicPath());

        Investisseur savedInvestisseur = investisseurRepository.save(investisseur);
        return InvestisseurDTO.fromEntity(savedInvestisseur);
    }    /**
     * Update an existing investor
     * @param id Investor ID
     * @param updateDTO Update data
     * @return Updated investor DTO
     * @throws ResourceNotFoundException if investor not found
     */
    @Transactional
    public InvestisseurDTO updateInvestisseur(Long id, UpdateInvestisseurDTO updateDTO) {
        Investisseur investisseur = investisseurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Investisseur not found with ID: " + id));

        // Update only non-null fields
        if (updateDTO.getName() != null) {
            investisseur.setName(updateDTO.getName());
        }
        if (updateDTO.getPhoneNumber() != null) {
            investisseur.setPhoneNumber(updateDTO.getPhoneNumber());
        }
        if (updateDTO.getLongitude() != null) {
            investisseur.setLongitude(updateDTO.getLongitude());
        }
        if (updateDTO.getLatitude() != null) {
            investisseur.setLatitude(updateDTO.getLatitude());
        }
        if (updateDTO.getTypeOfInvestments() != null) {
            investisseur.setTypeOfInvestments(updateDTO.getTypeOfInvestments());
        }
        if (updateDTO.getBudget() != null) {
            investisseur.setBudget(updateDTO.getBudget());
        }
        if (updateDTO.getDescription() != null) {
            investisseur.setDescription(updateDTO.getDescription());
        }
        if (updateDTO.getProfilePicPath() != null) {
            investisseur.setProfilePicPath(updateDTO.getProfilePicPath());
        }

        Investisseur updatedInvestisseur = investisseurRepository.save(investisseur);
        return InvestisseurDTO.fromEntity(updatedInvestisseur);
    }

    /**
     * Delete an investor
     * @param id Investor ID
     * @throws ResourceNotFoundException if investor not found
     */
    @Transactional
    public void deleteInvestisseur(Long id) {
        if (!investisseurRepository.existsById(id)) {
            throw new ResourceNotFoundException("Investisseur not found with ID: " + id);
        }
        investisseurRepository.deleteById(id);
    }

    /**
     * Find investors by type of investments
     * @param typeOfInvestments Type of investments to search for
     * @return List of matching investor DTOs
     */
    public List<InvestisseurDTO> findByTypeOfInvestments(String typeOfInvestments) {
        return investisseurRepository.findAll().stream()
                .filter(i -> i.getTypeOfInvestments() != null &&
                        i.getTypeOfInvestments().contains(typeOfInvestments))
                .map(InvestisseurDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Find investors by budget range
     * @param minBudget Minimum budget
     * @param maxBudget Maximum budget
     * @return List of matching investor DTOs
     */
    public List<InvestisseurDTO> findByBudgetRange(Double minBudget, Double maxBudget) {
        return investisseurRepository.findAll().stream()
                .filter(i -> i.getBudget() != null &&
                        i.getBudget() >= minBudget &&
                        i.getBudget() <= maxBudget)
                .map(InvestisseurDTO::fromEntity)
                .collect(Collectors.toList());
    }
}