package com.map2invest.map2invest_backend.repository;

import com.map2invest.map2invest_backend.model.Demande;
import com.map2invest.map2invest_backend.model.StatutDemande;
import com.map2invest.map2invest_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DemandeRepository extends JpaRepository<Demande, Long> {

    // Trouver toutes les demandes envoyées par un utilisateur
    List<Demande> findByExpediteur(User expediteur);

    // Trouver toutes les demandes reçues par un utilisateur
    List<Demande> findByDestinataire(User destinataire);

    // Trouver les demandes par statut
    List<Demande> findByStatut(StatutDemande statut);

    // Trouver les demandes envoyées par un utilisateur avec un certain statut
    List<Demande> findByExpediteurAndStatut(User expediteur, StatutDemande statut);

    // Trouver les demandes reçues par un utilisateur avec un certain statut
    List<Demande> findByDestinataireAndStatut(User destinataire, StatutDemande statut);

    // Trouver les demandes entre deux utilisateurs spécifiques
    List<Demande> findByExpediteurAndDestinataire(User expediteur, User destinataire);

    // Trouver les demandes par ID d'expéditeur
    List<Demande> findByExpediteurId(Long expediteurId);

    // Trouver les demandes par ID de destinataire
    List<Demande> findByDestinataireId(Long destinataireId);
}
