# Étape 1: Construire l'application avec Java 21
FROM maven:3.9.4-eclipse-temurin-21 AS build
WORKDIR /app

# Copier le pom.xml et télécharger les dépendances
COPY pom.xml ./
RUN mvn dependency:go-offline -B

# Copier le code source et construire l'application
COPY src/ ./src/
RUN mvn package -DskipTests

# Étape 2: Créer l'image finale avec Java 21
FROM eclipse-temurin:21-jre
WORKDIR /app

# Copier le fichier JAR depuis l'étape de build
COPY --from=build /app/target/*.jar app.jar

# Variables d’environnement pour Spring Boot
ENV SPRING_PROFILES_ACTIVE=prod

# Exposer le port utilisé par l’application
EXPOSE 8080

# Commande de démarrage
ENTRYPOINT ["java", "-jar", "app.jar"]
