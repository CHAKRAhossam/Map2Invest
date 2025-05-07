package com.map2invest.map2invest_backend.dto;

public class CreateInvestisseurDTO {
    private CreateUserDTO user;
    private String name;
    private String phoneNumber;
    private Double longitude;
    private Double latitude;
    private String typeOfInvestments;
    private Double budget;
    private String description;
    private String profilePicPath;

    // Default constructor
    public CreateInvestisseurDTO() {
    }

    // Getters and Setters
    public CreateUserDTO getUser() {
        return user;
    }

    public void setUser(CreateUserDTO user) {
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
