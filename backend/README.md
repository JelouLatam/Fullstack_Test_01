# Jelou Challenge - Backend

## 📦 Instalación
```bash
cd backend
npm install
```

## 🔧 Configuración

### Variables de Entorno

Copiar el archivo de ejemplo:
```bash
cp .env.example .env
```

Configurar las variables en `.env`:
```env
# Server
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1

# Logging
LOG_LEVEL=debug

# Database
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=root
DATABASE_PASSWORD=secret
DATABASE_NAME=jelou_db

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# CORS
ALLOWED_ORIGINS=http://localhost:5173
```

## 🗄️ Base de Datos

### Generar y Aplicar Migraciones
```bash
# Generar migraciones desde schema
npm run db:generate

# Aplicar migraciones a la base de datos
npm run db:migrate

# (Opcional) Abrir Drizzle Studio para explorar DB
npm run db:studio
```

## 🚀 Ejecutar en Desarrollo
```bash
npm run dev
```

El servidor estará disponible en: `http://localhost:3000`

## 🐳 Docker

### Solo Base de Datos
```bash
docker-compose up -d db
```

### Backend + Base de Datos
```bash
docker-compose up -d
```

## 📚 Documentación API

Swagger UI disponible en: `http://localhost:3000/api-docs`

## 🏗️ Estructura del Proyecto
```
backend/
├── src/
│   ├── features/              # Módulos organizados por feature
│   │   ├── auth/
│   │   │   ├── routes/
│   │   │   ├── controllers/   # 1 controller = 1 acción
│   │   │   ├── services/      # Lógica de negocio
│   │   │   ├── repositories/  # Acceso a datos (deprecado, ver shared)
│   │   │   └── schemas/       # Validaciones con superstruct
│   │   ├── projects/
│   │   ├── tasks/
│   │   └── dashboard/
│   ├── shared/
│   │   ├── repositories/      # Repositorios compartidos
│   │   ├── middlewares/       # Auth, validación, errores
│   │   ├── exceptions/        # Sistema de excepciones tipadas
│   │   └── utils/             # Logger, helpers
│   ├── config/
│   │   ├── container.ts       # Configuración de Awilix DI
│   │   ├── db.ts              # Conexión Drizzle
│   │   ├── env.ts             # Validación de variables de entorno
│   │   └── swagger.ts         # Documentación OpenAPI
│   ├── app.ts                 # Configuración de Express
│   └── server.ts              # Entry point
├── .env.example
├── package.json
├── tsconfig.json
├── drizzle.config.ts
└── docker-compose.yml
```

## 🎯 Endpoints Principales

### Autenticación

- `POST /api/v1/auth/register` - Registrar nuevo usuario
- `POST /api/v1/auth/login` - Iniciar sesión
- `GET /api/v1/auth/profile` - Obtener perfil (requiere autenticación)

### Proyectos

- `GET /api/v1/projects` - Listar proyectos (con paginación)
- `POST /api/v1/projects` - Crear proyecto
- `GET /api/v1/projects/:id` - Obtener proyecto
- `PATCH /api/v1/projects/:id` - Actualizar proyecto (solo owner)
- `DELETE /api/v1/projects/:id` - Eliminar proyecto (solo owner)

### Colaboradores

- `GET /api/v1/projects/:id/collaborators` - Listar colaboradores
- `POST /api/v1/projects/:id/collaborators` - Agregar colaborador (solo owner)
- `DELETE /api/v1/projects/:id/collaborators/:userId` - Remover colaborador (solo owner)

### Tareas

- `GET /api/v1/tasks` - Listar tareas (con filtros: projectId, status, priority)
- `POST /api/v1/tasks` - Crear tarea
- `GET /api/v1/tasks/:id` - Obtener tarea
- `PATCH /api/v1/tasks/:id` - Actualizar tarea
- `DELETE /api/v1/tasks/:id` - Eliminar tarea

### Dashboard

- `GET /api/v1/dashboard` - Obtener estadísticas del usuario

## 🔑 Stack Tecnológico

| Tecnología | Propósito |
|------------|-----------|
| **Node.js 20** | Runtime JavaScript |
| **TypeScript** | Type-safety |
| **Express** | Framework web |
| **Drizzle ORM** | ORM type-safe |
| **MySQL 8.0** | Base de datos relacional |
| **Awilix** | Inyección de dependencias |
| **Superstruct** | Validación de schemas |
| **JWT** | Autenticación |
| **Pino** | Logger de alto rendimiento |
| **tsx** | Dev runner para TypeScript |

## 📝 Scripts Disponibles
```bash
npm run dev          # Ejecutar en modo desarrollo con hot-reload
npm run build        # Compilar TypeScript a JavaScript
npm start            # Ejecutar versión compilada
npm run db:generate  # Generar migraciones de Drizzle
npm run db:migrate   # Aplicar migraciones
npm run db:studio    # Abrir Drizzle Studio (GUI para DB)
```

## 🏛️ Arquitectura

### Patrones Implementados

- **Repository Pattern**: Abstracción de acceso a datos
- **Dependency Injection**: Gestión de dependencias con Awilix
- **Feature-Based Structure**: Módulos autocontenidos por funcionalidad

## 📖 Ejemplos de Uso

### Registro de Usuario
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Crear Proyecto (requiere token)
```bash
curl -X POST http://localhost:3000/api/v1/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Mi Proyecto",
    "description": "Descripción del proyecto"
  }'
```

## 🐛 Troubleshooting

### Error de conexión a MySQL

Verificar que MySQL esté corriendo:
```bash
docker-compose ps
```

### Puerto ya en uso

Cambiar el puerto en `.env`:
```env
PORT=3001
```

## 📄 Licencia

Este proyecto fue desarrollado como parte de una prueba técnica para JelouLatam.