package com.map2invest.map2invest_backend.dto.demande;

import com.map2invest.map2invest_backend.model.StatutDemande;

public class UpdateDemandeDTO {
    private String message;
    private StatutDemande statut;
    
    // Default constructor
    public UpdateDemandeDTO() {
    }
    
    // Getters and Setters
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
}