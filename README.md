# Prueba Técnica - Fullstack Developer (Node.js + React)

## 🚀 Stack Tecnológico Implementado

### Backend

- **Runtime**: Node.js v18+
- **Framework**: Express.js v5.1.0
- **Lenguaje**: TypeScript v5.9.3
- **Base de Datos**: MongoDB v7 (con Mongoose v9.0.0)
- **Autenticación**: JWT (JSON Web Tokens)
- **Validación**: Zod v4.1.12
- **Documentación**: Swagger/OpenAPI (swagger-jsdoc + swagger-ui-express)
- **Comunicación en Tiempo Real**: Socket.IO v4.8.1
- **Seguridad**: bcryptjs, CORS

### Frontend

- **Framework**: React v19.2.0
- **Lenguaje**: TypeScript v5.9.3
- **Build Tool**: Vite v7.2.4
- **Routing**: React Router DOM v7.9.6
- **Estilos**: TailwindCSS v4.1.17
- **HTTP Client**: Axios v1.13.2
- **WebSocket Client**: Socket.IO Client v4.8.1

### DevOps

- **Containerización**: Docker + Docker Compose
- **Base de Datos**: MongoDB Container (mongo:7)

---

## 📋 Prerrequisitos

Para ejecutar este proyecto necesitas tener instalado:

- **Node.js** v18 o superior
- **npm** v8 o superior
- **Docker** y **Docker Compose** (opcional, para ejecución con contenedores)
- **Git**

---

## 🔧 Instalación

### Opción 1: Instalación Local (Sin Docker)

#### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd Fullstack_Test_01
```

#### 2. Configurar el Backend

```bash
cd backend
npm install
```

Crea un archivo `.env` en la carpeta `backend/` con las siguientes variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/project_management

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
```

> **Nota**: Asegúrate de tener MongoDB instalado y ejecutándose localmente en el puerto 27017, o usa MongoDB Atlas con una URI remota.

#### 3. Configurar el Frontend

```bash
cd ../frontend
npm install
```

Crea un archivo `.env` en la carpeta `frontend/` (opcional):

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

---

### Opción 2: Instalación con Docker 🐳 (Recomendado)

Esta opción levanta automáticamente MongoDB, Backend y Frontend en contenedores.

#### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd Fullstack_Test_01
```

#### 2. Configurar variables de entorno

Crea un archivo `.env` en `backend/` (puedes copiar desde `.env.example`):

```bash
cp backend/.env.example backend/.env
```

Edita el archivo `backend/.env` y configura:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://root:rootpassword@mongo:27017/project_management?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

#### 3. Construir y ejecutar los contenedores

```bash
docker compose up --build
```

Esto iniciará:

- **MongoDB** en `localhost:27017`
- **Backend** en `http://localhost:3000`
- **Frontend** en `http://localhost:5173`

---

## ▶️ Ejecución

### Ejecución Local (Sin Docker)

#### 1. Iniciar MongoDB

Asegúrate de que MongoDB esté ejecutándose localmente.

```bash
# Si instalaste MongoDB localmente
mongod
```

#### 2. Iniciar el Backend

```bash
cd backend
npm run dev
```

El servidor estará disponible en: `http://localhost:3000`

#### 3. Iniciar el Frontend

En otra terminal:

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en: `http://localhost:5173`

---

### Ejecución con Docker

```bash
# Iniciar todos los servicios
docker compose up

# Iniciar en segundo plano
docker compose up -d

# Ver logs
docker compose logs -f

# Detener servicios
docker compose down

# Reiniciar servicios
docker compose restart
```

---

## 📚 Documentación de la API

La documentación completa de la API está disponible mediante **Swagger UI**:

**URL**: [http://localhost:3000/docs](http://localhost:3000/docs)

### Endpoints Principales

#### Autenticación

- `POST /api/auth/register` - Registro de usuarios
- `POST /api/auth/login` - Inicio de sesión
- `GET /api/auth/me` - Obtener usuario autenticado

#### Usuarios

- `GET /api/users/stats` - Obtener estadísticas del usuario
- `GET /api/users/me` - Obtener perfil del usuario

#### Proyectos

- `GET /api/projects` - Listar proyectos (con paginación y filtros)
- `POST /api/projects` - Crear proyecto
- `GET /api/projects/:id` - Obtener proyecto por ID
- `PUT /api/projects/:id` - Actualizar proyecto
- `DELETE /api/projects/:id` - Eliminar proyecto
- `POST /api/projects/:id/collaborators` - Añadir colaborador
- `DELETE /api/projects/:id/collaborators/:userId` - Remover colaborador
- `GET /api/projects/:id/stats` - Obtener estadísticas del proyecto

#### Tareas

- `GET /api/tasks` - Listar tareas de un proyecto (con filtros)
- `POST /api/tasks` - Crear tarea
- `GET /api/tasks/:id` - Obtener tarea por ID
- `PUT /api/tasks/:id` - Actualizar tarea
- `DELETE /api/tasks/:id` - Eliminar tarea
- `PATCH /api/tasks/:id/assign` - Asignar tarea a usuario

---

## ✨ Características Implementadas

### ✅ Funcionalidades Principales

#### Autenticación y Seguridad

- ✅ Registro de usuarios con validación mediante Zod
- ✅ Login con generación de JWT
- ✅ Middleware de autenticación para proteger rutas
- ✅ Hash de contraseñas con bcryptjs
- ✅ Protección CORS configurada

#### Gestión de Proyectos

- ✅ CRUD completo de proyectos
- ✅ Sistema de permisos: solo el owner puede editar/eliminar
- ✅ Sistema de colaboradores: añadir y remover usuarios
- ✅ Paginación en listado de proyectos
- ✅ Búsqueda por nombre y descripción
- ✅ Filtros por owner y colaborador
- ✅ Ordenamiento flexible

#### Gestión de Tareas

- ✅ CRUD completo de tareas
- ✅ Estados: `todo`, `in_progress`, `completed`
- ✅ Prioridades: `low`, `medium`, `high`
- ✅ Asignación de tareas a colaboradores del proyecto
- ✅ Filtros por estado, prioridad y usuario asignado
- ✅ Búsqueda por título y descripción
- ✅ Paginación y ordenamiento
- ✅ Validación de permisos (solo miembros del proyecto pueden gestionar tareas)

#### Dashboard y Estadísticas

- ✅ Estadísticas de usuario:
  - Total de proyectos (owner + colaborador)
  - Total de tareas asignadas
  - Tareas por estado (pendiente, en progreso, completada)
  - Tareas por prioridad (baja, media, alta)
  - Porcentaje de progreso
- ✅ Estadísticas por proyecto:
  - Total de tareas
  - Tareas por estado
  - Tareas por prioridad

#### Frontend

- ✅ Interfaz moderna con TailwindCSS
- ✅ Sistema de autenticación con Context API
- ✅ Rutas protegidas con React Router v6
- ✅ Formularios con validación
- ✅ Dashboard interactivo
- ✅ Lista y tarjetas de proyectos
- ✅ Vista de lista de tareas
- ✅ Vista Kanban para tareas
- ✅ Filtros interactivos
- ✅ Gestión de colaboradores
- ✅ Asignación de tareas a usuarios
- ✅ Notificaciones en tiempo real con Socket.IO

#### Tiempo Real

- ✅ Socket.IO configurado en backend y frontend
- ✅ Notificaciones en tiempo real cuando:
  - Se asigna una tarea a un usuario
  - Se cambia el estado de una tarea
  - Se añade como colaborador a un proyecto

---

## 🏗️ Arquitectura del Proyecto

```
Fullstack_Test_01/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuraciones (DB, Swagger)
│   │   ├── middleware/      # Middlewares (auth)
│   │   ├── modules/         # Módulos por funcionalidad
│   │   │   ├── auth/       # Autenticación
│   │   │   ├── users/      # Usuarios y estadísticas
│   │   │   ├── projects/   # Proyectos y colaboradores
│   │   │   ├── tasks/      # Tareas
│   │   │   └── notifications/ # Notificaciones en tiempo real
│   │   ├── types/          # Tipos TypeScript
│   │   ├── utils/          # Utilidades (hash, jwt, responses)
│   │   └── server.ts       # Punto de entrada
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/            # Clientes API (axios)
│   │   ├── components/     # Componentes reutilizables
│   │   ├── context/        # Context API (Auth)
│   │   ├── hooks/          # Custom hooks
│   │   ├── layouts/        # Layouts (Auth, Dashboard)
│   │   ├── pages/          # Páginas de la aplicación
│   │   ├── router/         # Configuración de rutas
│   │   └── socket.ts       # Configuración Socket.IO
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
└── docker-compose.yml
```

---

**Ejemplo de registro:**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Usuario Test",
    "email": "test@example.com",
    "password": "password123"
  }'
```

---

## 🐛 Troubleshooting

### Error: `MONGO_URI está indefinida`

- Asegúrate de haber creado el archivo `.env` en la carpeta `backend/`
- Verifica que la variable `MONGO_URI` esté correctamente configurada

### Error: `Cannot connect to MongoDB`

- Si usas Docker: asegúrate de que el contenedor de MongoDB esté ejecutándose
- Si es local: verifica que MongoDB esté corriendo en el puerto 27017

### Puerto ya en uso

```bash
# Si el puerto 3000 o 5173 está ocupado
# Cambia el puerto en los archivos .env correspondientes
```

### Frontend no se conecta al backend

- Verifica que la URL de la API en el frontend apunte correctamente al backend
- Revisa la configuración de CORS en `backend/src/server.ts`

---

## 👨‍💻 Autor

Javier Arbulu

---
