-- Create database (uncomment if needed)
-- CREATE DATABASE map2invest;
-- USE map2invest;

-- Create users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
);

-- Create entreprises table
CREATE TABLE entreprises (
    user_id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    longitude DOUBLE NOT NULL,
    latitude DOUBLE NOT NULL,
    business_sector VARCHAR(255) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    profile_pic_path VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create investisseurs table
CREATE TABLE investisseurs (
    user_id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    longitude DOUBLE NOT NULL,
    latitude DOUBLE NOT NULL,
    type_of_investments VARCHAR(255) NOT NULL,
    budget DOUBLE NOT NULL,
    description VARCHAR(1000) NOT NULL,
    profile_pic_path VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create demandes table
CREATE TABLE demandes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    expediteur_id BIGINT NOT NULL,
    destinataire_id BIGINT NOT NULL,
    message VARCHAR(1000),
    statut VARCHAR(20) NOT NULL DEFAULT 'EN_ATTENTE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (expediteur_id) REFERENCES users(id),
    FOREIGN KEY (destinataire_id) REFERENCES users(id)
);

-- Optional: Create indexes for performance optimization
CREATE INDEX idx_demandes_expediteur ON demandes(expediteur_id);
CREATE INDEX idx_demandes_destinataire ON demandes(destinataire_id);
CREATE INDEX idx_demandes_statut ON demandes(statut);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);