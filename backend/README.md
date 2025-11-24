# TaskFlow Backend API

Backend REST API para la plataforma colaborativa de gestión de proyectos y tareas.

## 🚀 Stack Tecnológico

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Lenguaje**: TypeScript
- **Base de Datos**: MySQL 8.x
- **ORM**: TypeORM
- **Autenticación**: JWT + Two-Factor Authentication (2FA)
- **Email**: Nodemailer (Gmail SMTP)
- **AI Integration**: Groq SDK (Llama 3.1)
- **Logging**: Pino
- **Documentación**: Swagger/OpenAPI
- **Validación**: Express Validator + Zod
- **Rate Limiting**: express-rate-limit
- **Security**: Helmet, CORS

## 📋 Prerrequisitos

- Node.js 18 o superior
- MySQL 8.0 o superior
- npm o yarn
- Gmail account (para envío de emails) o servicio SMTP alternativo

## 🔧 Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
```

Editar `.env` con tus credenciales y configuración.

3. Inicializar base de datos:
```bash
# Crear la base de datos manualmente en MySQL
mysql -u root -p
CREATE DATABASE taskflow_db;
```

4. Ejecutar migraciones:
```bash
npm run migration:run
```

## 🏃 Ejecución

### Desarrollo
```bash
npm run dev
```

El servidor se ejecutará en `http://localhost:3000` (o el puerto configurado en `PORT`)

### Producción
```bash
npm run build
npm start
```

## 📚 Documentación API

Una vez que el servidor esté corriendo, accede a la documentación Swagger en:
- **Swagger UI**: http://localhost:3000/api-docs
- **JSON**: http://localhost:3000/api-docs.json

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch

# Coverage
npm run test:coverage
```

## 📁 Estructura del Proyecto

```
backend/
├── src/
│   ├── config/          # Configuraciones (DB, Swagger, Constants)
│   │   ├── constants.ts # Constantes centralizadas (rate limits, AI config, email config)
│   │   ├── database.ts  # Configuración de TypeORM
│   │   └── swagger.ts   # Configuración de Swagger/OpenAPI
│   ├── controllers/     # Controladores de rutas
│   ├── services/        # Lógica de negocio
│   ├── models/          # Entidades TypeORM
│   ├── routes/           # Definición de rutas
│   ├── middleware/       # Middlewares (auth, rate limiting, validation)
│   ├── utils/            # Utilidades
│   │   ├── env.ts        # Helpers para variables de entorno (incluye helpers de NODE_ENV)
│   │   ├── errors.ts     # Manejo centralizado de errores
│   │   ├── jwt.ts        # Utilidades JWT
│   │   ├── logger.ts     # Configuración de Pino logger
│   │   ├── permissions.ts # Sistema de permisos basado en roles
│   │   └── validators.ts # Validadores reutilizables
│   ├── types/            # TypeScript type definitions
│   ├── migrations/       # Migraciones de base de datos
│   ├── scripts/          # Scripts utilitarios
│   └── app.ts            # Punto de entrada de la aplicación
├── .env.example          # Variables de entorno ejemplo
└── package.json
```

## 🔐 Variables de Entorno

Ver `.env.example` para todas las variables requeridas.

### Principales:

**Servidor:**
- `PORT`: Puerto del servidor (default: 3000)
- `HOST`: Host del servidor (default: 0.0.0.0)
- `NODE_ENV`: Entorno (development, production, test)
- `API_URL`: URL completa de la API

**Base de Datos:**
- `DB_HOST`: Host de MySQL
- `DB_PORT`: Puerto de MySQL (default: 3306)
- `DB_USERNAME`: Usuario de MySQL
- `DB_PASSWORD`: Contraseña de MySQL
- `DB_DATABASE`: Nombre de la base de datos

**Autenticación:**
- `JWT_SECRET`: Secreto para firmar JWT tokens
- `JWT_EXPIRES_IN`: Tiempo de expiración del token (default: 7d)

**Frontend:**
- `FRONTEND_URL`: URL del frontend para CORS

**Email (Gmail):**
- `EMAIL_USER`: Email de Gmail
- `EMAIL_PASSWORD`: App Password de Gmail
- `APP_NAME`: Nombre de la aplicación (default: TaskFlow)
- Si no se configuran, usa modo test con Ethereal Email

**AI (Groq):**
- `GROQ_API_KEY`: API key de Groq (opcional, para funcionalidad de IA)
- `AI_MAX_USAGE_PER_DAY`: Límite diario de uso de IA por usuario (default: 100)

**Rate Limiting (opcional):**
- `RATE_LIMIT_WINDOW_MS`: Ventana de tiempo para rate limiting
- `RATE_LIMIT_MAX`: Máximo de solicitudes por ventana
- `AUTH_RATE_LIMIT_MAX`: Máximo de solicitudes de autenticación
- `TWO_FACTOR_RATE_LIMIT_MAX`: Máximo de solicitudes 2FA
- `AI_RATE_LIMIT_MAX`: Máximo de solicitudes de IA

**Logging:**
- `LOG_LEVEL`: Nivel de logging (default: info)

## ✨ Funcionalidades

### Autenticación
- Registro de usuarios
- Login con JWT
- Two-Factor Authentication (2FA) habilitado por defecto
- Recuperación de contraseña
- Refresh tokens

### Proyectos
- CRUD completo de proyectos
- Colaboradores en proyectos
- Permisos y acceso basados en roles
- SUPERADMIN y ADMIN pueden ver/gestionar todos los proyectos
- USER solo puede ver proyectos donde es colaborador

### Tareas
- CRUD completo de tareas
- Asignación de tareas a colaboradores
- Estados: pendiente, en progreso, completada
- Prioridades: baja, media, alta
- Duplicación de tareas
- Permisos basados en roles:
  - SUPERADMIN y ADMIN pueden gestionar todas las tareas
  - USER solo puede gestionar tareas en proyectos donde es colaborador

### Dashboard
- Estadísticas de proyectos y tareas
- Gráficos de estado y prioridad
- Actividad reciente

### IA
- Generación de contenido para tareas y proyectos
- Para tareas: genera User Story, Criterios de Aceptación y Subtareas basado en el título
- Para proyectos: genera descripción profesional
- Integración con Groq (Llama 3.1 - llama-3.1-8b-instant)
- Historial de contenido generado
- Límites de uso por usuario (configurable por variable de entorno)
- TODO: Implementar tracking diario en lugar de contador total

## 📝 Scripts Disponibles

- `npm run dev`: Ejecutar en modo desarrollo con hot reload (tsx watch)
- `npm run build`: Compilar TypeScript a JavaScript
- `npm start`: Ejecutar versión compilada
- `npm test`: Ejecutar tests
- `npm run test:watch`: Tests en modo watch
- `npm run test:coverage`: Coverage de tests
- `npm run lint`: Ejecutar ESLint
- `npm run lint:fix`: Ejecutar ESLint y corregir automáticamente
- `npm run format`: Formatear código con Prettier
- `npm run migration:generate`: Generar nueva migración
- `npm run migration:run`: Ejecutar migraciones pendientes
- `npm run migration:revert`: Revertir última migración

## 🔒 Seguridad

- **Helmet**: Headers de seguridad HTTP
- **CORS**: Configuración de origen cruzado
- **Rate Limiting**: Protección contra abuso y ataques DDoS
  - General: 100 solicitudes por 15 minutos
  - Autenticación: 10 solicitudes por 15 minutos
  - 2FA: 5 solicitudes por 5 minutos
  - IA: 10 solicitudes por 15 minutos
- **JWT**: Tokens seguros con expiración
- **2FA**: Autenticación de dos factores por email (habilitado por defecto)
- **Password Hashing**: bcrypt con salt rounds (10 rounds)
- **Input Validation**: Validación de entrada con express-validator y Zod
- **SQL Injection Protection**: TypeORM con queries parametrizadas
- **Role-Based Access Control (RBAC)**: Sistema de permisos con roles SUPERADMIN, ADMIN, USER
  - Permisos centralizados en `utils/permissions.ts`
  - Verificación de permisos en servicios

## 📊 Rate Limiting

El backend implementa rate limiting en diferentes niveles (configurables por variables de entorno):
- **General**: 100 solicitudes por 15 minutos (default)
- **Autenticación**: 10 solicitudes por 15 minutos (default)
- **2FA**: 5 solicitudes por 5 minutos (default)
- **IA**: 10 solicitudes por 15 minutos (default)

Los límites pueden configurarse mediante variables de entorno (ver `.env.example`).

## 🐳 Docker

Ver instrucciones en el README principal del proyecto o en `Dockerfile`.

## 📖 Convenciones de Código

- **TypeScript**: Tipado estricto habilitado
  - Uso de `type` en imports donde corresponde
  - Tipos explícitos para todas las funciones y parámetros
- **ESLint**: Reglas configuradas para TypeScript y Express
- **Prettier**: Formateo automático de código
- **Logger**: Pino para logging estructurado
- **Error Handling**: Manejo centralizado de errores con `AppError`
- **Constants**: Valores configurables centralizados en `src/config/constants.ts`
  - Rate limiting messages y defaults
  - HTTP messages
  - AI configuration
  - Email configuration (colores, SMTP test, defaults)
  - Token expiration times
- **Environment Helpers**: Funciones helper en `utils/env.ts`:
  - `getNodeEnv()`, `isDevelopment()`, `isProduction()`, `isTest()`
  - Reemplazo de `process.env.NODE_ENV` directos
- **Code Organization**:
  - Valores hardcodeados movidos a constantes o variables de entorno
  - Imports no utilizados eliminados
  - TODOs agregados para funcionalidades pendientes

## 🔄 Migraciones

Las migraciones se ejecutan automáticamente en desarrollo. En producción, usar:
```bash
npm run migration:run
```

Las migraciones son idempotentes y pueden ejecutarse múltiples veces de forma segura.
