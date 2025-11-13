package com.map2invest.map2invest_backend.dto.demande;

import com.map2invest.map2invest_backend.model.StatutDemande;
import java.time.LocalDateTime;

public class DemandeDTO {
    private Long id;
    private Long expediteurId;
    private String expediteurName;
    private Long destinataireId;
    private String destinataireName;
    private String message;
    private StatutDemande statut;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Default constructor
    public DemandeDTO() {
    }

    // Constructor with all fields
    public DemandeDTO(Long id, Long expediteurId, String expediteurName, Long destinataireId, 
                     String destinataireName, String message, StatutDemande statut,
                     LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.expediteurId = expediteurId;
        this.expediteurName = expediteurName;
        this.destinataireId = destinataireId;
        this.destinataireName = destinataireName;
        this.message = message;
        this.statut = statut;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getExpediteurId() {
        return expediteurId;
    }

    public void setExpediteurId(Long expediteurId) {
        this.expediteurId = expediteurId;
    }

    public String getExpediteurName() {
        return expediteurName;
    }

    public void setExpediteurName(String expediteurName) {
        this.expediteurName = expediteurName;
    }

    public Long getDestinataireId() {
        return destinataireId;
    }

    public void setDestinataireId(Long destinataireId) {
        this.destinataireId = destinataireId;
    }

    public String getDestinataireName() {
        return destinataireName;
    }

    public void setDestinataireName(String destinataireName) {
        this.destinataireName = destinataireName;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public StatutDemande getStatut() {
        return statut;
    }

    public void setStatut(StatutDemande statut) {
        this.statut = statut;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}