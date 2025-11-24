# Establecer la imagen base para build
FROM node:22-alpine3.21 AS builder

ARG APP_DIR=/taskflow-backend

# Crear el directorio de trabajo
WORKDIR ${APP_DIR}

# Copiar archivos de dependencias
COPY package.json package-lock.json ./

# Instalar dependencias
RUN npm ci

# Copiar código fuente
COPY . .

# Compilar TypeScript
RUN npm run build

# Establecer la imagen base para producción
FROM node:22-alpine3.21 AS production

ARG APP_DIR=/taskflow-backend

# Crear el directorio de trabajo
WORKDIR ${APP_DIR}

# Copiar archivos de artefacto y los archivos necesarios
COPY --from=builder ${APP_DIR}/dist ./dist/
COPY --from=builder ${APP_DIR}/package.json ./package.json
COPY --from=builder ${APP_DIR}/package-lock.json ./package-lock.json

# Instalar herramientas de compilación para módulos nativos como bcrypt
RUN apk add --no-cache python3 make g++

# Instalar solo dependencias de producción (ignorar scripts como husky)
RUN npm ci --only=production --ignore-scripts

# Reconstruir módulos nativos para la plataforma Alpine (antes de cambiar usuario)
RUN npm rebuild bcrypt --build-from-source || npm install bcrypt --build-from-source

# Crear usuario no-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Cambiar ownership
RUN chown -R nodejs:nodejs ${APP_DIR}

# Cambiar a usuario no-root
USER nodejs

# Exponer el puerto 3000
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Iniciar la aplicación
CMD ["npm", "start"]

