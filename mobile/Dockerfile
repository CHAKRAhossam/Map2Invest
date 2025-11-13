# Utiliser l'image Node.js
FROM node:18-alpine
WORKDIR /app

# Copier les fichiers de dépendances
COPY package.json package-lock.json ./
RUN npm ci

# Copier le reste du code
COPY . .

# Exposer le port du serveur de développement React Native
EXPOSE 8081

# Commande de démarrage du serveur Metro
CMD ["npm", "start"]