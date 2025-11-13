package com.map2invest.map2invest_backend.controller;

import com.map2invest.map2invest_backend.dto.demande.CreateDemandeDTO;
import com.map2invest.map2invest_backend.dto.demande.DemandeDTO;
import com.map2invest.map2invest_backend.dto.demande.UpdateDemandeDTO;
import com.map2invest.map2invest_backend.model.StatutDemande;
import com.map2invest.map2invest_backend.service.DemandeService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/demandes")
public class DemandeController {

    private final DemandeService demandeService;

    @Autowired
    public DemandeController(DemandeService demandeService) {
        this.demandeService = demandeService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR')")
    public ResponseEntity<DemandeDTO> createDemande(@Valid @RequestBody CreateDemandeDTO createDemandeDTO) {
        DemandeDTO createdDemande = demandeService.createDemande(createDemandeDTO);
        return new ResponseEntity<>(createdDemande, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR', 'ADMIN')")
    public ResponseEntity<DemandeDTO> getDemandeById(@PathVariable Long id) {
        DemandeDTO demande = demandeService.getDemandeById(id);
        return ResponseEntity.ok(demande);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DemandeDTO>> getAllDemandes() {
        List<DemandeDTO> demandes = demandeService.getAllDemandes();
        return ResponseEntity.ok(demandes);
    }

    @GetMapping("/expediteur/{expediteurId}")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR', 'ADMIN')")
    public ResponseEntity<List<DemandeDTO>> getDemandesByExpediteur(@PathVariable Long expediteurId) {
        List<DemandeDTO> demandes = demandeService.getDemandesByExpediteur(expediteurId);
        return ResponseEntity.ok(demandes);
    }

    @GetMapping("/destinataire/{destinataireId}")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR', 'ADMIN')")
    public ResponseEntity<List<DemandeDTO>> getDemandesByDestinataire(@PathVariable Long destinataireId) {
        List<DemandeDTO> demandes = demandeService.getDemandesByDestinataire(destinataireId);
        return ResponseEntity.ok(demandes);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR')")
    public ResponseEntity<DemandeDTO> updateDemande(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDemandeDTO updateDemandeDTO) {
        DemandeDTO updatedDemande = demandeService.updateDemande(id, updateDemandeDTO);
        return ResponseEntity.ok(updatedDemande);
    }

    @PatchMapping("/{id}/statut")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR')")
    public ResponseEntity<DemandeDTO> updateStatut(
            @PathVariable Long id,
            @RequestParam StatutDemande statut) {
        DemandeDTO updatedDemande = demandeService.updateStatut(id, statut);
        return ResponseEntity.ok(updatedDemande);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR', 'ADMIN')")
    public ResponseEntity<Void> deleteDemande(@PathVariable Long id) {
        demandeService.deleteDemande(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/expediteur/{userId}/details")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> getExpediteurDetails(@PathVariable Long userId) {
        Map<String, Object> expediteurDetails = demandeService.getExpediteurDetails(userId);
        return ResponseEntity.ok(expediteurDetails);
    }

    @GetMapping("/destinataire/{userId}/details")
    @PreAuthorize("hasAnyRole('ENTREPRISE', 'INVESTISSEUR', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> getDestinataireDetails(@PathVariable Long userId) {
        Map<String, Object> destinataireDetails = demandeService.getDestinataireDetails(userId);
        return ResponseEntity.ok(destinataireDetails);
    }
}
