package com.map2invest.map2invest_backend.controller;

import com.map2invest.map2invest_backend.dto.entreprise.CreateEntrepriseDTO;
import com.map2invest.map2invest_backend.dto.entreprise.EntrepriseDTO;
import com.map2invest.map2invest_backend.dto.entreprise.UpdateEntrepriseDTO;
import com.map2invest.map2invest_backend.exception.ResourceNotFoundException;
import com.map2invest.map2invest_backend.service.EntrepriseService;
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
@RequestMapping("/entreprises")
@CrossOrigin(origins = "*")
public class EntrepriseController {

    @Autowired
    private EntrepriseService entrepriseService;

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    /**
     * Get all companies
     * @return List of company DTOs
     */
    @GetMapping
    public ResponseEntity<List<EntrepriseDTO>> getAllEntreprises() {
        List<EntrepriseDTO> entreprises = entrepriseService.getAllEntreprises();
        return new ResponseEntity<>(entreprises, HttpStatus.OK);
    }

    /**
     * Get company by ID
     * @param id Company ID
     * @return Company DTO
     */
    @GetMapping("/{id}")
    public ResponseEntity<EntrepriseDTO> getEntrepriseById(@PathVariable Long id) {
        try {
            EntrepriseDTO entreprise = entrepriseService.getEntrepriseById(id);
            return new ResponseEntity<>(entreprise, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    /**
     * Create a new company
     * @param createDTO Company creation data
     * @return Created company DTO
     */
    @PostMapping("/create")
    public ResponseEntity<?> createEntreprise(@RequestBody CreateEntrepriseDTO createDTO) {
        try {
            EntrepriseDTO createdEntreprise = entrepriseService.createEntreprise(createDTO);
            return ResponseEntity.ok(createdEntreprise);
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Upload profile picture for a company
     * @param id Company ID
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

            // Update the company with the file path
            UpdateEntrepriseDTO updateDTO = new UpdateEntrepriseDTO();
            updateDTO.setProfilePicPath(filePath.toString());

            // Update the company record
            entrepriseService.updateEntreprise(id, updateDTO);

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
     * Update an existing company
     * @param id Company ID
     * @param updateDTO Update data
     * @return Updated company DTO
     */
    @PutMapping("/{id}")
    public ResponseEntity<EntrepriseDTO> updateEntreprise(
            @PathVariable Long id,
            @RequestBody UpdateEntrepriseDTO updateDTO) {
        try {
            EntrepriseDTO updatedEntreprise = entrepriseService.updateEntreprise(id, updateDTO);
            return new ResponseEntity<>(updatedEntreprise, HttpStatus.OK);
        } catch (ResourceNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Delete a company
     * @param id Company ID
     * @return No content response
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEntreprise(@PathVariable Long id) {
        try {
            entrepriseService.deleteEntreprise(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (ResourceNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    /**
     * Find companies by business sector
     * @param sector Business sector to search for
     * @return List of matching company DTOs
     */
    @GetMapping("/bySector")
    public ResponseEntity<List<EntrepriseDTO>> findByBusinessSector(
            @RequestParam String sector) {
        List<EntrepriseDTO> entreprises = entrepriseService.findByBusinessSector(sector);
        return new ResponseEntity<>(entreprises, HttpStatus.OK);
    }
}