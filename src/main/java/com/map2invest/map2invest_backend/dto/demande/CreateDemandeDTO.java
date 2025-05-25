package com.map2invest.map2invest_backend.dto.demande;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CreateDemandeDTO {
    @NotNull(message = "Expediteur ID is required")
    private Long expediteurId;

    @NotNull(message = "Destinataire ID is required")
    private Long destinataireId;

    @NotBlank(message = "Message is required")
    @Size(max = 1000, message = "Message must be less than 1000 characters")
    private String message;
    
    // Default constructor
    public CreateDemandeDTO() {
    }
    
    // Constructor with all fields
    public CreateDemandeDTO(Long expediteurId, Long destinataireId, String message) {
        this.expediteurId = expediteurId;
        this.destinataireId = destinataireId;
        this.message = message;
    }
    
    // Getters and Setters
    public Long getExpediteurId() {
        return expediteurId;
    }
    
    public void setExpediteurId(Long expediteurId) {
        this.expediteurId = expediteurId;
    }
    
    public Long getDestinataireId() {
        return destinataireId;
    }
    
    public void setDestinataireId(Long destinataireId) {
        this.destinataireId = destinataireId;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
}