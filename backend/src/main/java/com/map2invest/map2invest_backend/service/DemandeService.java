package com.map2invest.map2invest_backend.service;

import com.map2invest.map2invest_backend.dto.demande.CreateDemandeDTO;
import com.map2invest.map2invest_backend.dto.demande.DemandeDTO;
import com.map2invest.map2invest_backend.dto.demande.UpdateDemandeDTO;
import com.map2invest.map2invest_backend.dto.entreprise.EntrepriseDTO;
import com.map2invest.map2invest_backend.dto.investisseur.InvestisseurDTO;
import com.map2invest.map2invest_backend.exception.BadRequestException;
import com.map2invest.map2invest_backend.exception.ResourceNotFoundException;
import com.map2invest.map2invest_backend.model.Demande;
import com.map2invest.map2invest_backend.model.Entreprise;
import com.map2invest.map2invest_backend.model.Investisseur;
import com.map2invest.map2invest_backend.model.Role;
import com.map2invest.map2invest_backend.model.StatutDemande;
import com.map2invest.map2invest_backend.model.User;
import com.map2invest.map2invest_backend.repository.DemandeRepository;
import com.map2invest.map2invest_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class DemandeService {

    private final DemandeRepository demandeRepository;
    private final UserRepository userRepository;

    @Autowired
    public DemandeService(DemandeRepository demandeRepository, UserRepository userRepository) {
        this.demandeRepository = demandeRepository;
        this.userRepository = userRepository;
    }

    public DemandeDTO createDemande(CreateDemandeDTO createDemandeDTO) {
        // Récupération des utilisateurs
        User expediteur = userRepository.findById(createDemandeDTO.getExpediteurId())
                .orElseThrow(() -> new ResourceNotFoundException("Expéditeur non trouvé avec l'ID: " + createDemandeDTO.getExpediteurId()));

        User destinataire = userRepository.findById(createDemandeDTO.getDestinataireId())
                .orElseThrow(() -> new ResourceNotFoundException("Destinataire non trouvé avec l'ID: " + createDemandeDTO.getDestinataireId()));

        // Vérification que les utilisateurs ont des rôles différents (investisseur et entreprise)
        if (!hasValidRoles(expediteur, destinataire)) {
            throw new BadRequestException("Les demandes ne peuvent être envoyées qu'entre une entreprise et un investisseur");
        }

        // Création de la demande
        Demande demande = new Demande();
        demande.setExpediteur(expediteur);
        demande.setDestinataire(destinataire);
        demande.setMessage(createDemandeDTO.getMessage());
        demande.setStatut(StatutDemande.EN_ATTENTE);
        demande.setCreatedAt(LocalDateTime.now());

        // Sauvegarde et conversion en DTO
        Demande savedDemande = demandeRepository.save(demande);
        return convertToDTO(savedDemande);
    }

    public DemandeDTO updateDemande(Long id, UpdateDemandeDTO updateDemandeDTO) {
        Demande demande = demandeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée avec l'ID: " + id));

        // Mise à jour des champs si fournis
        if (updateDemandeDTO.getMessage() != null) {
            demande.setMessage(updateDemandeDTO.getMessage());
        }

        if (updateDemandeDTO.getStatut() != null) {
            demande.setStatut(updateDemandeDTO.getStatut());
        }

        // Mise à jour automatique de la date
        demande.setUpdatedAt(LocalDateTime.now());

        // Sauvegarde et conversion en DTO
        Demande updatedDemande = demandeRepository.save(demande);
        return convertToDTO(updatedDemande);
    }

    public DemandeDTO getDemandeById(Long id) {
        Demande demande = demandeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée avec l'ID: " + id));
        return convertToDTO(demande);
    }

    public List<DemandeDTO> getAllDemandes() {
        return demandeRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<DemandeDTO> getDemandesByExpediteur(Long expediteurId) {
        return demandeRepository.findByExpediteurId(expediteurId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<DemandeDTO> getDemandesByDestinataire(Long destinataireId) {
        return demandeRepository.findByDestinataireId(destinataireId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public void deleteDemande(Long id) {
        if (!demandeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Demande non trouvée avec l'ID: " + id);
        }
        demandeRepository.deleteById(id);
    }

    public DemandeDTO updateStatut(Long id, StatutDemande statut) {
        Demande demande = demandeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Demande non trouvée avec l'ID: " + id));

        demande.setStatut(statut);
        demande.setUpdatedAt(LocalDateTime.now());

        Demande updatedDemande = demandeRepository.save(demande);
        return convertToDTO(updatedDemande);
    }

    // Méthode utilitaire pour vérifier que les utilisateurs ont des rôles compatibles
    private boolean hasValidRoles(User expediteur, User destinataire) {
        // Vérification que l'un est ENTREPRISE et l'autre est INVESTISSEUR
        return (expediteur.getRole() == Role.ENTREPRISE && destinataire.getRole() == Role.INVESTISSEUR) ||
                (expediteur.getRole() == Role.INVESTISSEUR && destinataire.getRole() == Role.ENTREPRISE);
    }

    // Méthodes pour récupérer les détails de l'expéditeur selon son rôle
    public Map<String, Object> getExpediteurDetails(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé avec l'ID: " + userId));

        Map<String, Object> details = new HashMap<>();
        details.put("id", user.getId());
        details.put("firstName", user.getFirstName());
        details.put("lastName", user.getLastName());
        details.put("email", user.getEmail());
        details.put("role", user.getRole());

        if (user.getRole() == Role.ENTREPRISE && user.getEntreprise() != null) {
            Entreprise entreprise = user.getEntreprise();
            Map<String, Object> entrepriseDetails = new HashMap<>();
            entrepriseDetails.put("nomEntreprise", entreprise.getName());
            entrepriseDetails.put("secteurActivite", entreprise.getBusinessSector());
            entrepriseDetails.put("description", entreprise.getDescription());
            // Ajoutez d'autres champs de l'entreprise selon votre modèle
            details.put("entrepriseDetails", entrepriseDetails);
        } else if (user.getRole() == Role.INVESTISSEUR && user.getInvestisseur() != null) {
            Investisseur investisseur = user.getInvestisseur();
            Map<String, Object> investisseurDetails = new HashMap<>();
            investisseurDetails.put("typeInvestisseur", investisseur.getTypeOfInvestments());
            investisseurDetails.put("Description", investisseur.getDescription());
            investisseurDetails.put("budgetInvestissement", investisseur.getBudget());
            // Ajoutez d'autres champs de l'investisseur selon votre modèle
            details.put("investisseurDetails", investisseurDetails);
        }

        return details;
    }

    // Méthode pour récupérer les détails du destinataire selon son rôle
    public Map<String, Object> getDestinataireDetails(Long userId) {
        // Même implémentation que getExpediteurDetails
        return getExpediteurDetails(userId);
    }

    // Méthode pour convertir une entité Demande en DTO
    private DemandeDTO convertToDTO(Demande demande) {
        User expediteur = demande.getExpediteur();
        User destinataire = demande.getDestinataire();

        return new DemandeDTO(
                demande.getId(),
                expediteur.getId(),
                expediteur.getFirstName() + " " + expediteur.getLastName(),
                destinataire.getId(),
                destinataire.getFirstName() + " " + destinataire.getLastName(),
                demande.getMessage(),
                demande.getStatut(),
                demande.getCreatedAt(),
                demande.getUpdatedAt()
        );
    }
}
