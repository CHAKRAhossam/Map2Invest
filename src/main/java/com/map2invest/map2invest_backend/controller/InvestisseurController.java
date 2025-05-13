package com.map2invest.map2invest_backend.controller;

import com.map2invest.map2invest_backend.dto.investisseur.CreateInvestisseurDTO;
import com.map2invest.map2invest_backend.dto.investisseur.InvestisseurDTO;
import com.map2invest.map2invest_backend.dto.investisseur.UpdateInvestisseurDTO;
import com.map2invest.map2invest_backend.exception.ResourceNotFoundException;
import com.map2invest.map2invest_backend.service.InvestisseurService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/investisseurs")
@CrossOrigin(origins = "*")
public class InvestisseurController {

    @Autowired
    private InvestisseurService investisseurService;

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    /**
     * Get all investors
     * @return List of investor DTOs
     */
    @GetMapping
    public ResponseEntity<List<InvestisseurDTO>> getAllInvestisseurs() {
        List<InvestisseurDTO> investisseurs = investisseurService.getAllInvestisseurs();
        return new ResponseEntity<>(investisseurs, HttpStatus.OK);
    }

    /**
     * Get investor by ID
     * @param id Investor ID
     * @return Investor DTO
     */
    @GetMapping("/{id}")
    public ResponseEntity<InvestisseurDTO> getInvestisseurById(@PathVariable Long id) {
        try {
            InvestisseurDTO investisseur = investisseurService.getInvestisseurById(id);
            return new ResponseEntity<>(investisseur, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    /**
     * Create a new investor
     * @param createDTO Investor creation data
     * @return Created investor DTO
     */
    @PostMapping("/create")
    public ResponseEntity<?> createInvestisseur(@RequestBody CreateInvestisseurDTO createDTO) {
        try {
            InvestisseurDTO createdInvestor = investisseurService.createInvestisseur(createDTO);
            return ResponseEntity.ok(createdInvestor);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Upload profile picture for an investor
     * @param id Investor ID
     * @param file Profile picture file
     * @return Success message
     */
    @PostMapping(value = "/{id}/upload-profile-pic", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadProfilePicture(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        try {
            // Ensure upload directory exists
            File directory = new File(uploadDir);
            if (!directory.exists()) {
                directory.mkdirs();
            }

            // Generate unique filename
            String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path filePath = Paths.get(uploadDir, filename);

            // Save the file
            Files.copy(file.getInputStream(), filePath);

            // Update the investor with the file path
            UpdateInvestisseurDTO updateDTO = new UpdateInvestisseurDTO();
            updateDTO.setProfilePicPath(filePath.toString());

            // Update the investor record
            investisseurService.updateInvestisseur(id, updateDTO);

            return ResponseEntity.ok(Map.of(
                    "message", "Profile picture uploaded successfully",
                    "path", filePath.toString()
            ));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to upload file: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Update an existing investor
     * @param id Investor ID
     * @param updateDTO Update data
     * @return Updated investor DTO
     */
    @PutMapping("/{id}")
    public ResponseEntity<InvestisseurDTO> updateInvestisseur(
            @PathVariable Long id,
            @RequestBody UpdateInvestisseurDTO updateDTO) {
        try {
            InvestisseurDTO updatedInvestisseur = investisseurService.updateInvestisseur(id, updateDTO);
            return new ResponseEntity<>(updatedInvestisseur, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Delete an investor
     * @param id Investor ID
     * @return No content response
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInvestisseur(@PathVariable Long id) {
        try {
            investisseurService.deleteInvestisseur(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (ResourceNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    /**
     * Find investors by type of investments
     * @param type Type of investments to search for
     * @return List of matching investor DTOs
     */
    @GetMapping("/byType")
    public ResponseEntity<List<InvestisseurDTO>> findByTypeOfInvestments(
            @RequestParam String type) {
        List<InvestisseurDTO> investisseurs = investisseurService.findByTypeOfInvestments(type);
        return new ResponseEntity<>(investisseurs, HttpStatus.OK);
    }

    /**
     * Find investors by budget range
     * @param min Minimum budget
     * @param max Maximum budget
     * @return List of matching investor DTOs
     */
    @GetMapping("/byBudget")
    public ResponseEntity<List<InvestisseurDTO>> findByBudgetRange(
            @RequestParam Double min,
            @RequestParam Double max) {
        List<InvestisseurDTO> investisseurs = investisseurService.findByBudgetRange(min, max);
        return new ResponseEntity<>(investisseurs, HttpStatus.OK);
    }
}