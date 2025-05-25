package com.map2invest.map2invest_backend.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = true) // Now nullable since Clerk handles passwords
    private String password;

    @Column(name = "clerk_id", unique = true)
    private String clerkId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private Role role;

    // Bidirectional relationships - only one will be populated based on role
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Entreprise entreprise;

    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Investisseur investisseur;

    @OneToMany(mappedBy = "expediteur")
    private List<Demande> demandesEnvoyees;

    @OneToMany(mappedBy = "destinataire")
    private List<Demande> demandesRecues;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getClerkId() {
        return clerkId;
    }

    public void setClerkId(String clerkId) {
        this.clerkId = clerkId;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Entreprise getEntreprise() {
        return entreprise;
    }

    public void setEntreprise(Entreprise entreprise) {
        if (this.role != Role.ENTREPRISE) {
            throw new IllegalStateException("Cannot set Entreprise for a User with role: " + this.role);
        }
        this.entreprise = entreprise;
    }

    public Investisseur getInvestisseur() {
        return investisseur;
    }

    public void setInvestisseur(Investisseur investisseur) {
        if (this.role != Role.INVESTISSEUR) {
            throw new IllegalStateException("Cannot set Investisseur for a User with role: " + this.role);
        }
        this.investisseur = investisseur;
    }

    public List<Demande> getDemandesEnvoyees() {
        return demandesEnvoyees;
    }

    public void setDemandesEnvoyees(List<Demande> demandesEnvoyees) {
        this.demandesEnvoyees = demandesEnvoyees;
    }

    public List<Demande> getDemandesRecues() {
        return demandesRecues;
    }

    public void setDemandesRecues(List<Demande> demandesRecues) {
        this.demandesRecues = demandesRecues;
    }
}