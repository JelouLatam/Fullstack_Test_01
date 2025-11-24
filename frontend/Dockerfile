# Establecer la imagen base para build
FROM node:22-alpine3.21 AS builder

ARG APP_DIR=/taskflow-frontend
ARG VITE_API_URL=http://localhost:3000

# Crear el directorio de trabajo
WORKDIR ${APP_DIR}

# Copiar archivos de dependencias
COPY package.json package-lock.json ./

# Instalar dependencias
RUN npm ci

# Copiar código fuente
COPY . .

# Establecer variable de entorno para el build
ENV VITE_API_URL=${VITE_API_URL}

# Compilar aplicación
RUN npm run build

# Establecer la imagen base para producción (nginx)
FROM nginx:alpine AS production

# Copiar archivos compilados
COPY --from=builder /taskflow-frontend/dist /usr/share/nginx/html

# Copiar configuración de nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer el puerto 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# Iniciar nginx
CMD ["nginx", "-g", "daemon off;"]

