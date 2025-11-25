# Decisiones Técnicas
---

## 📋 Información General

- **Nombre del Candidato**: Angel Cubas
- **Fecha de Inicio**: 24/11/2025
- **Fecha de Entrega**: 26/11/2025
- **Tiempo Dedicado**: ~28 horas

---

## 🛠️ Stack Tecnológico Elegido

### Backend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| Node.js | 20.x | LTS con mejor soporte de ESM y performance optimizado |
| Express | 4.x | Framework minimalista, probado en producción, altamente extensible |
| Base de Datos | MySQL 8.0 | Relacional por naturaleza de los datos (proyectos-tasks-users con relaciones claras) |
| ORM | Drizzle ORM | Type-safe, lightweight, SQL-like API, migraciones sencillas, mejor performance que TypeORM/Prisma |
| Validación | Superstruct | Ligero, type-safe, integración directa con TypeScript |
| Logger | Pino | 5x más rápido que Winston, structured logging, footprint mínimo |
| Dev Runner | tsx | Zero-config, watch mode nativo, más rápido que ts-node |
| DI | Awilix | Lightweight, soporta scoped/singleton, integración limpia con Express |

### Frontend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| React | 18.x | Requerimiento del proyecto + ecosistema maduro |
| Build Tool | Vite | 10x más rápido que CRA, HMR instantáneo, mejor DX |
| Router | React Router v6 | Standard de facto, API declarativa |
| Estado Global | Zustand | Solo para auth (user + token). Minimalista, sin boilerplate |
| Data Fetching | React Query | Cache automático, invalidación inteligente, manejo de loading/error out-of-the-box |
| Estilos | Tailwind + shadcn/ui | Rapidez de desarrollo, componentes preconstruidos, DX excelente |
| Formularios | React Hook Form + Zod | Performance (uncontrolled), validación type-safe |
| DnD | @dnd-kit | Moderno, accesible, mejor que react-beautiful-dnd (mantenimiento activo) |

---

## 🏗️ Arquitectura

### Backend: Feature-Based Architecture + DI
```
backend/
├── src/
│   ├── features/           # Módulos independientes
│   │   ├── auth/
│   │   │   ├── routes/
│   │   │   ├── controllers/   # 1 controller = 1 responsabilidad
│   │   │   ├── services/      # Lógica de negocio
│   │   │   └── schemas/       # Validaciones superstruct
│   │   ├── projects/
│   │   ├── tasks/
│   │   └── dashboard/
│   ├── shared/
|   |   |__ db/
│   |   |   └── schema.ts 
│   │   ├── repositories/      # Repositorios compartidos
│   │   ├── middlewares/
│   │   ├── exceptions/        # Sistema de excepciones tipadas
│   │   └── utils/
│   ├── config/
│   │   ├── container.ts       # Awilix DI container
│   │   └── db.ts
```

**Decisiones clave:**

1. **Feature-based**: Cada módulo es autocontenido, facilita escalabilidad y testing
2. **Repository Pattern**: Abstracción de DB, permite cambiar ORM sin afectar lógica
3. **Dependency Injection**: Awilix gestiona todas las dependencias, facilita testing y desacoplamiento
4. **Controllers delgados**: Solo reciben request → llaman service → devuelven response
5. **Excepciones tipadas**: 7 clases específicas (HttpException, NotFoundException, etc.) para responses consistentes

### Frontend: Component-Based + Hooks Pattern
```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui base
│   │   ├── projects/        # Componentes específicos
│   │   ├── tasks/
│   │   └── dashboard/
│   ├── pages/               # Route components
│   ├── hooks/               # Custom hooks (API calls con React Query)
│   ├── stores/              # Zustand (solo auth)
│   ├── schemas/             # Zod validation schemas
│   └── types/               # TypeScript interfaces
```

**Decisiones clave:**

1. **shadcn/ui**: Componentes copiables (no npm package), customizables, Tailwind-first
2. **React Query como estado**: Cache automático, elimina necesidad de Redux/Context para data
3. **Zustand solo para auth**: Estado mínimo (user + token), evita prop drilling
4. **Path aliases (@/)**: Imports limpios, fácil refactoring

---

## 🗄️ Diseño de Base de Datos

### Elección: MySQL

**Razones:**
- Datos relacionales claros (users → projects → tasks)
- Integridad referencial con FK + ON DELETE CASCADE
- Transacciones ACID necesarias para operaciones multi-tabla
- Queries complejos con JOINs (ej: projects + collaborators + tasks)

### Schema Principal

**users**
- id, email (unique), password, name, timestamps

**projects**
- id, name, description, owner_id (FK → users), timestamps

**project_collaborators** (many-to-many)
- project_id (FK), user_id (FK), added_at
- PK compuesta (project_id, user_id)

**tasks**
- id, project_id (FK), title, description, status, priority, assigned_to (FK → users, nullable), timestamps

**Índices agregados:**
- `email_idx` en users (login frecuente)
- `owner_idx` en projects (filtro por owner)
- `task_project_idx`, `task_status_idx`, `task_priority_idx` en tasks (filtros en kanban)

**Relaciones:**
- `ON DELETE CASCADE` en FKs para limpieza automática (borrar proyecto → borrar tasks)
- `ON DELETE SET NULL` en task.assigned_to (borrar usuario → tarea sin asignar)

---

## 🔐 Seguridad

### Implementaciones

- **Hash de contraseñas**: bcryptjs (salt rounds: 10)
- **JWT**: Expira en 7d, almacenado en localStorage
- **Validación de inputs**: Superstruct en backend + Zod en frontend (doble capa)
- **CORS**: Configurado con `allowedOrigins` explícitos desde .env
- **Headers de seguridad**: Helmet habilitado con defaults
- **Auth middleware**: Verifica JWT en cada request protegida, inyecta `req.user`

### Vulnerabilidades Consideradas

- **SQL Injection**: Drizzle usa prepared statements por defecto
- **XSS**: React escapa HTML automáticamente, Helmet agrega CSP
- **Rate limiting**: No implementado (tiempo limitado, agregaría express-rate-limit)

---

## 🎨 Decisiones de UI/UX

### Framework: shadcn/ui + Tailwind CSS

**Razón**: 
- Componentes preconstruidos pero customizables
- Tailwind-first (utility classes, no CSS custom)
- Radix UI primitives (accesibilidad + composabilidad)
- Copia componentes al proyecto (control total)

### Patrones de Diseño

- **Loading States**: Skeleton components para todos los fetches
- **Error Handling**: Sonner toasts (success/error), inline FormMessage en forms
- **Feedback Visual**: Toasts para acciones, disabled states en buttons, loading spinners

### Decisiones UX Clave

1. **Tasks por proyecto**: Evita overwhelm de ver todas las tasks juntas
2. **Kanban drag & drop**: Cambio de status intuitivo (UX > forms)
3. **Empty states**: Guían al usuario a crear su primer proyecto/task
---

## 🧪 Testing

**No se implementó**: Dado el tiempo (48h), prioricé funcionalidad completa sobre testing.

---

## 🐳 Docker

### Implementación

- [x] Dockerfile backend (Node 20-alpine, multi-stage)
- [x] docker-compose.yml (backend + MySQL)
- [ ] Dockerfile frontend (agregaría nginx para servir build)

**Decisiones:**
- **Alpine base**: Imagen mínima (~5MB vs ~900MB Debian)
- **Multi-stage build**: Separa dependencies de runtime (imagen final más ligera)
- **Healthcheck en MySQL**: Backend espera a que DB esté lista
- **Volumes**: Persistencia de datos MySQL + hot-reload código en dev

---

## ⚡ Optimizaciones

### Backend

- **Drizzle ORM**: Queries 2-3x más rápidos que TypeORM u otros ORM's
- **Pino logger**: Librería ligera, JSON structured
- **tsx runner**: Startup 3x más rápido que ts-node
- **Índices DB**: Queries en tablas grandes (tasks) usan índices optimizados
- **Scoped DI**: Cada request tiene su propio scope (evita leaks de memoria)

### Frontend

- **Vite**: HMR instantáneo, build 10x más rápido que CRA
- **React Query**: Cache automático, reduce requests redundantes
- **Code splitting**: React.lazy + Suspense (agregaría con más tiempo)
- **Zustand**: State mínimo, re-renders optimizados
- **shadcn/ui**: Tree-shaking automático (solo importas lo que usas)

---

## 🚧 Desafíos y Soluciones

### Desafío 1: Drag & Drop en Kanban + Actualización de Status

**Problema:**
@dnd-kit es más complejo que react-beautiful-dnd, documentación confusa para sortable + droppable zones.

**Solución:**
- Usé `SortableContext` por columna con `id` = status
- `DragOverlay` para preview visual durante drag

**Aprendizaje:**
@dnd-kit requiere setup inicial más verbose pero es más flexible y mantenible.

### Desafío 2: Permisos Granulares (Owner vs Collaborator)

**Problema:**
Tasks requieren verificar acceso a nivel proyecto + task. ProjectRepository debe exponer `hasAccess()`.

**Solución:**
- Métodos helper: `isOwner()`, `isCollaborator()`, `hasAccess()`
- Services validan permisos antes de cada acción

**Aprendizaje:**
Repository Pattern facilita centralizar lógica de permisos reutilizable.

---

## 🎯 Trade-offs

### Trade-off 1: localStorage vs httpOnly Cookies para JWT

**Opciones:**
- **localStorage**: Vulnerable a XSS, pero simple + funciona en SPA
- **httpOnly cookies**: Protege vs XSS, pero requiere CSRF tokens + SSR/BFF

**Elegí**: localStorage

**Razón:**
- Tiempo limitado (48h) → prioricé funcionalidad
- React escapa HTML (mitiga XSS básico)
- En producción usaría cookies + sameSite strict + CSRF tokens

### Trade-off 2: Drizzle vs Prisma

**Opciones:**
- **Drizzle**: Lightweight, SQL-like, control fino, menos "magia"
- **Prisma**: DX increíble, schema declarativo, cliente pesado

**Elegí**: Drizzle

**Razón:**
- Queries dinámicos en filtros de tasks (Drizzle más flexible)
- Performance crítico en reads frecuentes (Prisma tiene overhead)
- Type-safety equivalente, menos bundle size

---

## 🔮 Mejoras Futuras

1. **Testing**
   - Descripción: Unit + integration tests en backend/frontend
   - Beneficio: Confianza en refactors, menos bugs en producción
   - Tiempo estimado: 8-10 horas

2. **Real-time con WebSockets**
   - Descripción: Socket.io para tasks updates en tiempo real
   - Beneficio: Colaboración multi-usuario sin recargar
   - Tiempo estimado: 6-8 horas

3. **Notificaciones Push**
   - Descripción: Sistema de notificaciones (task asignada, proyecto compartido)
   - Beneficio: Mayor engagement, UX mejorada
   - Tiempo estimado: 4-6 horas

4. **CI/CD Pipeline**
   - Descripción: GitHub Actions (lint, test, build, deploy)
   - Beneficio: Deploy automático, menos errores humanos
   - Tiempo estimado: 4-6 horas

---

## 📚 Recursos Consultados

- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [@dnd-kit Documentation](https://docs.dndkit.com/)
- [React Query v5 Docs](https://tanstack.com/query/latest)
- [Awilix GitHub](https://github.com/jeffijoe/awilix)
- [Pino Logger Benchmarks](https://github.com/pinojs/pino#benchmarks)

---

## 🤔 Reflexión Final

### ¿Qué salió bien?

- **Arquitectura escalable**: Feature-based + DI facilita agregar módulos
- **DX excelente**: tsx + Vite + shadcn/ui = desarrollo muy rápido
- **Type-safety end-to-end**: TypeScript + Drizzle + Zod = 0 runtime errors
- **UI profesional**: shadcn/ui da look & feel pulido sin esfuerzo

### ¿Qué mejoraría?

- **Testing**: Prioricé features sobre tests (trade-off consciente)
- **Error boundaries**: Frontend crashea en error React (falta graceful degradation)
- **Optimistic updates**: React Query soporta UI updates antes de response
- **Accessibility**: Falta ARIA labels, keyboard navigation en kanban

### ¿Qué aprendiste?

- **Drizzle ORM**: Primera vez usándolo en producción, excelente DX
- **@dnd-kit**: Setup inicial complejo pero muy flexible
- **Feature-based architecture**: Escalabilidad >> arquitectura en capas tradicional
- **shadcn/ui approach**: Copy components > npm packages (control total)

---

**Fecha de última actualización**: 26/11/2025