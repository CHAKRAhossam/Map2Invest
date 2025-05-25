# Étape 1: Construire l'application
FROM node:18-alpine AS build
WORKDIR /app

# Copier les fichiers de dépendances
COPY package.json package-lock.json ./
RUN npm ci

# Copier le reste du code et construire l'application
COPY . .
RUN npm run build

# Étape 2: Créer l'image finale
FROM node:18-alpine
WORKDIR /app

# Copier les fichiers nécessaires depuis l'étape de build
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/public ./public
COPY --from=build /app/.next ./.next
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/next.config.js ./

# Variable d'environnement pour l'URL de l'API
ENV NEXT_PUBLIC_API_URL=http://backend:8080

# Exposer le port utilisé par l'application
EXPOSE 3000

# Commande de démarrage
CMD ["npm", "start"]