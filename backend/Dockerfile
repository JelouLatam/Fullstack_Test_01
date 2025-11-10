FROM node:18-alpine

WORKDIR /app

# Copiar package.json e instalar dependencias
COPY package*.json ./
RUN npm install

# Copiar source code
COPY . .

# Exponer puerto-
EXPOSE 3001

# Comando para desarrollo
CMD ["npm", "run", "dev"]
