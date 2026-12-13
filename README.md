# Plataforma de Gestión de Proyectos y Tareas

Prueba técnica Fullstack (Node.js + React) de **Danna Stefania Urdánigo Ochoa**.

Plataforma colaborativa de proyectos y tareas, parecida a Trello: registro e inicio de sesión con JWT, proyectos con colaboradores, tareas con estado, prioridad, responsable y fecha límite (vistas de lista, tablero y cronograma) y un dashboard con estadísticas.

**Stack:** Node.js + Express + TypeScript + MySQL (backend) · React 18 + TypeScript + React Router v6 + Tailwind (frontend).

Las decisiones técnicas y los trade-offs están en [`TECHNICAL_DECISIONS.md`](./TECHNICAL_DECISIONS.md).

---

# 📖 Instrucciones de Ejecución

## Prerrequisitos

- **Node.js 20.19 o superior** (probado con Node 22)
- **Docker** y Docker Compose (para MySQL, o para levantar todo el proyecto con un solo comando)

## Instalación

**Opción A: todo con Docker (un solo comando)**

```bash
docker compose up --build
```

Con eso se levantan MySQL, el backend (http://localhost:3000) y el frontend (http://localhost:8080). Para cargar datos de ejemplo:

```bash
docker compose exec backend node dist/seed.js
```

> MySQL se publica en el puerto **3307** del equipo (no en el 3306) para no chocar con un MySQL local. Entre contenedores sigue usando el 3306.

**Opción B: desarrollo local**

```bash
# 1. Base de datos (solo MySQL, puerto 3307)
docker compose up -d db

# 2. Backend
cd backend
cp .env.example .env
npm install

# 3. Frontend
cd ../frontend
cp .env.example .env
npm install
```

## Configuración

`backend/.env` (los valores de `.env.example` ya coinciden con `docker-compose.yml`):

```bash
PORT=3000
DB_HOST=localhost
DB_PORT=3307
DB_NAME=project_management
DB_USER=app
DB_PASSWORD=app_password
JWT_SECRET=<mínimo 16 caracteres; cámbialo en producción>
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

`frontend/.env`:

```bash
VITE_API_URL=http://localhost:3000/api
```

## Ejecución

```bash
# Backend (http://localhost:3000). Las tablas se crean al arrancar.
cd backend
npm run dev
npm run seed        # (opcional) datos de ejemplo

# Frontend (http://localhost:5173)
cd frontend
npm run dev
```

## Tests

```bash
cd backend  && npm test               # 43 tests (Jest + Supertest, SQLite en memoria; no requiere MySQL)
cd backend  && npm run test:coverage  # con cobertura (~97 %)
cd frontend && npm test               # 14 tests (Vitest + Testing Library)
```

El CI de GitHub Actions (`.github/workflows/ci.yml`) corre los tipos, los tests, el build y la construcción de las imágenes Docker.

## API Documentation

- Swagger: http://localhost:3000/api/docs
- OpenAPI en JSON: http://localhost:3000/api/docs/openapi.json
- Para probar endpoints protegidos: `POST /auth/login`, copia el `token` y pulsa **Authorize**.

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` · `/api/auth/login` | Registro e inicio de sesión (devuelven JWT) |
| GET | `/api/auth/me` | Perfil del usuario autenticado |
| GET / POST | `/api/projects` | Listar (búsqueda y paginación) / crear proyectos |
| GET / PATCH / DELETE | `/api/projects/:id` | Detalle / editar / eliminar (solo el dueño edita y elimina) |
| POST | `/api/projects/:id/members` | Agregar colaborador por email (solo el dueño) |
| DELETE | `/api/projects/:id/members/:userId` | Quitar colaborador (o salirse uno mismo) |
| GET / POST | `/api/projects/:id/tasks` | Listar (filtros, orden, paginación) / crear tareas |
| GET / PATCH / DELETE | `/api/projects/:id/tasks/:taskId` | Detalle / actualizar / eliminar tarea |
| GET | `/api/projects/dashboard` | Resumen global del usuario |
| GET | `/api/projects/:id/stats` | Estadísticas de un proyecto |

## Credenciales de Prueba

Después de cargar los datos de ejemplo (`npm run seed` en `backend/`, o el comando de Docker de arriba):

| Usuario | Email | Contraseña |
|---------|-------|------------|
| Demo | `demo@example.com` | `Demo1234` |
| Ana | `ana@example.com` | `Demo1234` |

Para ver los permisos, se debe entrar con Ana en una ventana de incógnito: es miembro de un proyecto de Demo y no puede editarlo ni eliminarlo.
