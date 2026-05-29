FROM node:18-alpine AS base

WORKDIR /app

# Dependencias de producción
FROM base AS dependencies
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

# Dependencias de desarrollo
FROM base AS dev-dependencies
COPY package*.json ./
RUN npm install && npm cache clean --force

# Build
FROM base AS build
COPY --from=dev-dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Producción
FROM base AS production
ENV NODE_ENV=production
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./

EXPOSE 3000

CMD ["sh", "-c", "echo 'Esperando a que la base de datos esté lista...' && sleep 5 && echo 'Ejecutando seed de la base de datos...' && npm run seed  && echo 'Iniciando el servidor...' && npm run start"]

