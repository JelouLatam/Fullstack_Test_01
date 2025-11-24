# TaskFlow Frontend

Frontend React para la plataforma colaborativa de gestión de proyectos y tareas.

## 🚀 Stack Tecnológico

- **Framework**: React 18+
- **Lenguaje**: TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Estilos**: TailwindCSS
- **Estado Global**: Zustand
- **Data Fetching**: TanStack React Query v5
- **HTTP Client**: Axios
- **Formularios**: React Hook Form + Zod
- **Notificaciones**: React Hot Toast
- **Gráficos**: Recharts
- **Iconos**: React Icons
- **Testing**: Vitest + Testing Library

## 📋 Prerrequisitos

- Node.js 18 o superior
- npm o yarn
- Backend API corriendo (ver README del backend)

## 🔧 Instalación

1. Instalar dependencias:

```bash
npm install
```

2. Configurar variables de entorno (opcional):

```bash
# Crear .env.local si es necesario
VITE_API_URL=http://localhost:3000/api
```

## 🏃 Ejecución

### Desarrollo

```bash
npm run dev
```

La aplicación se ejecutará en `http://localhost:5173`

### Producción

```bash
npm run build
npm run preview
```

El build de producción se genera en la carpeta `dist/`.

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch

# Tests con UI
npm run test:ui

# Coverage
npm run test:coverage
```

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/       # Componentes reutilizables
│   │   ├── ui/          # Componentes UI base (Pagination, Tooltip)
│   │   ├── layout/      # Componentes de layout (Sidebar, MainLayout, Breadcrumbs)
│   │   ├── dashboard/   # Componentes del dashboard (Charts, StatCards)
│   │   ├── tasks/       # Componentes de tareas
│   │   ├── projects/    # Componentes de proyectos
│   │   └── PasswordChecklist/  # Validación de contraseñas
│   ├── pages/           # Páginas/Vistas
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── TwoFactorAuth.tsx
│   │   ├── ResetPassword.tsx
│   │   ├── Projects.tsx
│   │   ├── ProjectDetail.tsx
│   │   ├── Tasks.tsx
│   │   ├── Error404.tsx
│   │   └── Error500.tsx
│   ├── hooks/           # Custom hooks
│   │   └── useSessionTimeout.ts
│   ├── store/           # Estado global (Zustand)
│   │   └── authStore.ts
│   ├── services/        # Servicios API
│   │   ├── api.ts       # Configuración de Axios
│   │   ├── authService.ts
│   │   ├── projectService.ts
│   │   ├── taskService.ts
│   │   ├── dashboardService.ts
│   │   ├── twoFactorService.ts
│   │   ├── passwordResetService.ts
│   │   └── aiService.ts
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/           # Utilidades
│   │   ├── errorHandler.ts
│   │   ├── token.ts
│   │   └── permissions.ts
│   ├── constants/       # Constantes y configuración
│   │   └── index.ts
│   ├── tests/           # Configuración de tests
│   │   ├── setup.ts
│   │   └── testUtils.tsx
│   ├── App.tsx          # Componente raíz
│   └── main.tsx         # Punto de entrada
├── public/              # Assets estáticos
├── index.html           # HTML principal
└── package.json
```

## 📝 Scripts Disponibles

- `npm run dev`: Ejecutar en modo desarrollo con hot reload
- `npm run build`: Compilar para producción
- `npm run preview`: Previsualizar build de producción
- `npm test`: Ejecutar tests con Vitest
- `npm run test:watch`: Tests en modo watch
- `npm run test:ui`: Tests con interfaz gráfica
- `npm run test:coverage`: Coverage de tests
- `npm run lint`: Ejecutar ESLint
- `npm run lint:fix`: Ejecutar ESLint y corregir automáticamente
- `npm run format`: Formatear código con Prettier

## 🎨 TailwindCSS

El proyecto usa TailwindCSS con configuración personalizada. Los colores primarios y la paleta están definidos en `tailwind.config.js`.

### Colores Principales:

- **Primary**: Azul profesional (#1A73E8)
- **Secondary**: Azul oscuro (#1557B0)
- **Status**: Success, Error, Warning, Info

## 🔗 API Integration

El frontend se comunica con el backend a través de Axios. La configuración base está en `src/services/api.ts`.

### Características:

- Interceptores para autenticación automática
- Manejo centralizado de errores
- Rate limiting handling
- Refresh tokens automático

### React Query:

- Configuración global en `App.tsx`
- Queries y mutations con cache inteligente
- Refetch automático en reconexión
- Optimistic updates

## ✨ Funcionalidades

### Autenticación

- Login con email y contraseña
- Two-Factor Authentication (2FA) por email
- Registro de nuevos usuarios
- Recuperación de contraseña
- Gestión de sesión

### Proyectos

- Lista de proyectos con paginación
- Crear, editar y eliminar proyectos
- Vista detalle de proyecto
- Gestión de colaboradores
- Filtros y búsqueda

### Tareas

- Lista de tareas con múltiples vistas (Lista, Grid, Kanban)
- Crear, editar y eliminar tareas
- Duplicar tareas
- Asignación a colaboradores
- Filtros avanzados (estado, prioridad, proyecto, asignado)
- Ordenamiento
- Modal de detalle de tarea con información completa
- Generación de descripción con IA (requiere título de tarea)

### Dashboard

- Estadísticas generales
- Gráficos de estado y prioridad
- Actividad reciente
- Enlaces rápidos

### IA

- Generación de contenido para tareas y proyectos
- Para tareas: requiere título y genera User Story, Criterios de Aceptación y Subtareas
- Para proyectos: genera descripción profesional
- Sugerencias de IA con opción de usar o descartar
- Historial de contenido generado

## 🎯 Constantes y Configuración

Las constantes están centralizadas en `src/constants/index.ts`:

- **COLORS**: Paleta de colores (incluye colores primarios, secundarios, UI y estados)
  - `PRIMARY.TASKFLOW`: Color principal de la aplicación (#4FAFC3)
  - `UI.BACKGROUND_LIGHT`: Color de fondo claro (#f5f5f5)
  - `UI.BORDER_LIGHT`: Color de borde claro (#D7D7D6)
- **ROUTES**: Rutas de la aplicación (incluye rutas de autenticación y errores)
- **API_CONFIG**: Configuración de React Query (stale time, retry, etc.)
- **TOAST_CONFIG**: Configuración de notificaciones (duración, posición, estilos)
- **PAGINATION**: Valores por defecto de paginación
- **TOOLTIP_CONFIG**: Configuración de tooltips
- **STORAGE_KEYS**: Claves de localStorage
- **FORM_LIMITS**: Límites de validación de formularios
- **TIMING**: Constantes de tiempo (delays, buffers)

## 🔒 Seguridad

- **Protected Routes**: Rutas protegidas con autenticación
- **Token Management**: Gestión segura de tokens JWT
- **Error Boundaries**: Manejo de errores de React
- **Input Validation**: Validación con Zod schemas
- **Password Requirements**: Validación de contraseñas seguras
- **Session Timeout**: Cierre automático de sesión por inactividad (30 minutos)
- **Role-Based Access Control**: Permisos basados en roles (SUPERADMIN, ADMIN, USER)

## 📱 Responsive Design

La aplicación es completamente responsive:

- **Mobile**: Sidebar colapsable, navegación adaptativa
- **Tablet**: Layout optimizado
- **Desktop**: Vista completa con sidebar expandible

## 🎨 Componentes UI

### Componentes Base:

- **Pagination**: Paginación reutilizable
- **Tooltip**: Tooltips con posicionamiento inteligente
- **Skeleton**: Loading states
- **ErrorBoundary**: Manejo de errores de React

### Componentes de Layout:

- **Sidebar**: Navegación principal con estado persistente
- **MainLayout**: Layout principal con header
- **Breadcrumbs**: Navegación de breadcrumbs
- **ProtectedRoute**: Wrapper para rutas protegidas

## 🧩 Hooks Personalizados

- **useSidebar**: Hook para acceder al contexto del sidebar (ubicado en `components/layout/useSidebar.ts`)
- **useSessionTimeout**: Hook para manejo de timeout de sesión con advertencia previa

## 📊 Estado Global

Zustand se usa para el estado de autenticación:

- Token management
- User data (incluye rol del usuario)
- Authentication state
- Logout functionality
- Previous user ID tracking (para limpiar cache de React Query al cambiar de usuario)

## 🔄 React Query

Configuración optimizada:

- **Stale Time**: 5 minutos
- **Retry**: 1 intento
- **Refetch on Window Focus**: Deshabilitado
- **Cache Management**: Limpieza automática de cache al cambiar de usuario
- **Query Keys**: Incluyen `user?.id` para cache por usuario

## 🐳 Docker

Ver `Dockerfile` para configuración de producción con Nginx.

## 📖 Convenciones de Código

- **TypeScript**: Tipado estricto habilitado
  - Uso de `type` en imports donde corresponde
  - Tipos explícitos para props y estados
- **ESLint**: Reglas configuradas para React y TypeScript
- **Prettier**: Formateo automático con plugin de TailwindCSS
- **Fast Refresh**: Hot reload optimizado (componentes separados de hooks)
- **Path Aliases**: Imports con alias (`@components`, `@services`, etc.)
- **Code Organization**: 
  - Valores hardcodeados movidos a constantes
  - Imports no utilizados eliminados
  - TODOs agregados para funcionalidades pendientes

## 🎯 Path Aliases

Configurados en `tsconfig.json` y `vite.config.ts`:

- `@components` → `src/components`
- `@pages` → `src/pages`
- `@services` → `src/services`
- `@store` → `src/store`
- `@utils` → `src/utils`
- `@types` → `src/types`
- `@constants` → `src/constants`
- `@hooks` → `src/hooks`
