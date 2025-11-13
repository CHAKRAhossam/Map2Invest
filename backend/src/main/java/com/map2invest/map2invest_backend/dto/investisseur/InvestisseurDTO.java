package com.map2invest.map2invest_backend.dto.investisseur;

import com.map2invest.map2invest_backend.dto.user.UserDTO;
import com.map2invest.map2invest_backend.model.Investisseur;

public class InvestisseurDTO {
    private Long id;
    private UserDTO user;
    private String name;
    private String phoneNumber;
    private Double longitude;
    private Double latitude;
    private String typeOfInvestments;
    private Double budget;
    private String description;
    private String profilePicPath;

    // Default constructor
    public InvestisseurDTO() {
    }

    // Constructor with fields
    public InvestisseurDTO(Long id, UserDTO user, String name, String phoneNumber,
                           Double longitude, Double latitude, String typeOfInvestments,
                           Double budget, String description, String profilePicPath) {
        this.id = id;
        this.user = user;
        this.name = name;
        this.phoneNumber = phoneNumber;
        this.longitude = longitude;
        this.latitude = latitude;
        this.typeOfInvestments = typeOfInvestments;
        this.budget = budget;
        this.description = description;
        this.profilePicPath = profilePicPath;
    }

    // Factory method to create DTO from entity
    public static InvestisseurDTO fromEntity(Investisseur investisseur) {
        return new InvestisseurDTO(
                investisseur.getId(),
                UserDTO.fromEntity(investisseur.getUser()),
                investisseur.getName(),
                investisseur.getPhoneNumber(),
                investisseur.getLongitude(),
                investisseur.getLatitude(),
                investisseur.getTypeOfInvestments(),
                investisseur.getBudget(),
                investisseur.getDescription(),
                investisseur.getProfilePicPath()
        );
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public UserDTO getUser() {
        return user;
    }

    public void setUser(UserDTO user) {
        this.user = user;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public String getTypeOfInvestments() {
        return typeOfInvestments;
    }

    public void setTypeOfInvestments(String typeOfInvestments) {
        this.typeOfInvestments = typeOfInvestments;
    }

    public Double getBudget() {
        return budget;
    }

    public void setBudget(Double budget) {
        this.budget = budget;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getProfilePicPath() {
        return profilePicPath;
    }

    public void setProfilePicPath(String profilePicPath) {
        this.profilePicPath = profilePicPath;
    }
}