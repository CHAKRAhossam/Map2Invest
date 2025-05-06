package com.map2invest.map2invest_backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "investisseurs")
public class Investisseur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "phone_number", nullable = false)
    private String phoneNumber;

    @Column(name = "longitude", nullable = false)
    private Double longitude;

    @Column(name = "latitude", nullable = false)
    private Double latitude;

    @Column(name = "type_of_investments", nullable = false)
    private String typeOfInvestments;

    @Column(name = "budget", nullable = false)
    private Double budget;

    @Column(name = "description", nullable = false, length = 1000)
    private String description;

    @Column(name = "profile_pic_path")
    private String profilePicPath;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
        if (user != null) {
            if (user.getRole() != Role.INVESTISSEUR) {
                throw new IllegalArgumentException("User must have INVESTISSEUR role to be associated with an Investisseur");
            }
            user.setInvestisseur(this);
        }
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