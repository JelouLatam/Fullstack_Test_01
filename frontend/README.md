# Jelou Challenge - Frontend

## 📦 Instalación
```bash
cd frontend
npm install
```

## 🔧 Configuración

### Variables de Entorno

Copiar el archivo de ejemplo:
```bash
cp .env.example .env
```

Configurar la URL del backend en `.env`:
```env
VITE_API_URL=http://localhost:3000/api/v1
```

## 🚀 Ejecutar en Desarrollo
```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:5173`

## 🏗️ Build para Producción
```bash
# Generar build optimizado
npm run build

# Preview del build
npm run preview
```

## 📁 Estructura del Proyecto
```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/                # Componentes base de shadcn/ui
│   │   ├── projects/          # Componentes de proyectos
│   │   ├── tasks/             # Componentes de tareas
│   │   └── dashboard/         # Componentes de dashboard
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── login-page.tsx
│   │   │   └── register-page.tsx
│   │   ├── projects/
│   │   │   └── projects-page.tsx
│   │   ├── tasks/
│   │   │   └── project-tasks-page.tsx
│   │   └── dashboard/
│   │       └── dashboard-page.tsx
│   ├── layouts/
│   │   ├── auth-layout.tsx    # Layout para auth (login/register)
│   │   └── dashboard-layout.tsx  # Layout principal con sidebar
│   ├── hooks/                 # Custom hooks con React Query
│   │   ├── use-auth.ts
│   │   ├── use-projects.ts
│   │   ├── use-tasks.ts
│   │   └── use-dashboard.ts
│   ├── stores/
│   │   └── auth-store.ts      # Zustand store (solo auth)
│   ├── lib/
│   │   ├── api-client.ts      # Configuración de Axios
│   │   ├── query-client.ts    # Configuración de React Query
│   │   └── utils.ts           # Utilidades (cn, etc.)
│   ├── schemas/               # Schemas de validación con Zod
│   │   ├── auth-schemas.ts
│   │   ├── project-schemas.ts
│   │   └── task-schemas.ts
│   ├── types/                 # TypeScript interfaces
│   │   ├── auth.ts
│   │   ├── project.ts
│   │   ├── task.ts
│   │   └── dashboard.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── router.tsx             # Configuración de rutas
│   └── index.css              # Estilos globales + Tailwind
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 🎨 Características

### Autenticación

- ✅ Login y registro con validación
- ✅ Almacenamiento de JWT en localStorage
- ✅ Auto-logout en token inválido (401)
- ✅ Rutas protegidas con redirección automática
- ✅ Carga automática de perfil de usuario

### Proyectos

- ✅ CRUD completo de proyectos
- ✅ Paginación de lista de proyectos
- ✅ Gestión de colaboradores
- ✅ Permisos diferenciados (owner vs collaborator)
- ✅ Navegación directa a tareas del proyecto

### Tareas

- ✅ Tablero Kanban con drag & drop
- ✅ Vista scoped por proyecto
- ✅ Filtros por status y prioridad
- ✅ CRUD completo de tareas
- ✅ Cambio de status mediante arrastre
- ✅ Indicadores visuales de prioridad

### Dashboard

- ✅ Estadísticas generales del usuario
- ✅ Gráficos de distribución de tareas
- ✅ Breakdown de prioridades
- ✅ Proyectos y tareas recientes
- ✅ Quick actions para acciones comunes

## 🔑 Stack Tecnológico

| Tecnología | Propósito |
|------------|-----------|
| **React 18** | Librería UI |
| **TypeScript** | Type-safety |
| **Vite** | Build tool y dev server |
| **React Router v6** | Enrutamiento |
| **React Query** | Data fetching y cache |
| **Axios** | Cliente HTTP |
| **Zustand** | Estado global (solo auth) |
| **React Hook Form** | Gestión de formularios |
| **Zod** | Validación de schemas |
| **Tailwind CSS** | Estilos utility-first |
| **shadcn/ui** | Componentes UI preconstruidos |
| **@dnd-kit** | Drag and drop para Kanban |
| **Sonner** | Toast notifications |
| **Lucide React** | Iconos |
| **date-fns** | Formateo de fechas |

## 🗺️ Rutas de la Aplicación

### Públicas

- `/login` - Página de inicio de sesión
- `/register` - Página de registro

### Protegidas (requieren autenticación)

- `/dashboard` - Dashboard principal con estadísticas
- `/projects` - Lista de proyectos con paginación
- `/projects/:projectId/tasks` - Tablero Kanban de tareas por proyecto

## 📝 Scripts Disponibles
```bash
npm run dev       # Desarrollo con hot-reload
npm run build     # Build de producción
npm run preview   # Preview del build de producción
npm run lint      # Ejecutar ESLint
```

## 🐛 Troubleshooting

### Error de conexión con el backend

Verificar que:
1. El backend esté corriendo en `http://localhost:3000`
2. La variable `VITE_API_URL` en `.env` sea correcta
3. CORS esté configurado en el backend

### Hot-reload no funciona

Reiniciar el dev server:
```bash
npm run dev
```

## 📄 Licencia

Este proyecto fue desarrollado como parte de una prueba técnica para JelouLatam.