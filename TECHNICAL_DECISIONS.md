# Decisiones Técnicas
## Jaime Angelo Antunez Lugo

> Este documento describe las decisiones técnicas tomadas durante el desarrollo del proyecto TaskFlow, una plataforma colaborativa de gestión de proyectos y tareas.

---

## Información General

- **Nombre del Candidato**: Jaime Angelo Antunez Lugo
- **Fecha de Inicio**: 21/11/2024 5:00 PM
- **Fecha de Entrega**: 23/11/2024 11:00 PM
- **Tiempo Dedicado**: 26 horas efectivas

---

## Stack Tecnológico Elegido

### Backend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| Node.js | 22.x (Docker) / 20.x+ (desarrollo) | Node.js 22.x en Docker para producción (mejor rendimiento). Node.js 20.x+ para desarrollo local (LTS con amplio soporte). El código es compatible con ambas versiones. Los tipos de TypeScript (@types/node ^20.10.6) funcionan correctamente con Node 20+ |
| Express | 4.18.2 | Versión estable y LTS de Express 4.x. Elegido sobre Express 5.x (aún en beta) por estabilidad y ecosistema maduro. Incluye mejoras de seguridad, soporte nativo para async/await, y compatibilidad completa con TypeScript. Los middlewares utilizados (helmet, cors, express-validator, express-rate-limit) están optimizados y probados para Express 4.x |
| Base de Datos | MySQL 8.0 | Base de datos relacional robusta, ideal para relaciones complejas entre proyectos, tareas y usuarios. Mejor rendimiento en consultas complejas con JOINs comparado con MongoDB |
| ORM | TypeORM | Soporte completo para TypeScript, migraciones integradas, query builder potente, y decoradores que facilitan la definición de modelos |
| Validación | express-validator + Zod | express-validator para validación de requests HTTP, Zod para validación de tipos y esquemas complejos en TypeScript |
| Testing | Jest | Framework de testing maduro, excelente integración con TypeScript, soporte para mocks y coverage reports |

### Frontend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| React | 18.2.0 | React 18.x fue elegido sobre React 17.x por las mejoras en concurrencia (Concurrent Features), mejor rendimiento con Automatic Batching, y soporte nativo para Suspense mejorado. React 19.x aún estaba en desarrollo al momento del proyecto. La versión 18.2.0 específicamente es estable y compatible con todas las librerías del ecosistema utilizadas (React Router v6, React Hook Form, TanStack Query v5). React 18 introduce mejoras significativas en renderizado concurrente que mejoran la experiencia de usuario, especialmente en componentes complejos como el Dashboard con múltiples gráficos y datos |
| Build Tool | Vite | Build tool extremadamente rápido, HMR instantáneo, mejor experiencia de desarrollo que Create React App |
| Estado Global | Zustand | Librería ligera y simple, menos boilerplate que Redux, perfecta para estado de autenticación |
| Data Fetching | TanStack React Query v5 | Manejo inteligente de caché, refetch automático, optimistic updates, y mejor DX que fetch nativo |
| Estilos | TailwindCSS | Utility-first CSS, desarrollo rápido, bundle size optimizado con purging, fácil de mantener |
| Formularios | React Hook Form + Zod | React Hook Form para performance (menos re-renders), Zod para validación type-safe y sincronización con backend |
| HTTP Client | Axios | Interceptores para manejo automático de tokens y errores, mejor que fetch para APIs complejas |
| Gráficos | Recharts | Librería React nativa, fácil de usar, customizable, y mejor integración que Chart.js |
| Testing | Vitest + Testing Library | Vitest es más rápido que Jest para proyectos Vite, Testing Library para tests centrados en el usuario |

### Tecnologías Adicionales

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| Logging | Pino | Logger estructurado de alto rendimiento, ideal para producción con soporte para múltiples niveles y formateo JSON |
| Documentación | Swagger/OpenAPI | Estándar de la industria, generación automática desde comentarios JSDoc, interfaz interactiva para probar endpoints |
| Email | Nodemailer | Librería estándar para envío de emails en Node.js, soporte para SMTP (Gmail), modo test con Ethereal Email, y templates HTML personalizados |
| IA | Groq SDK | Integración con Groq API (Llama 3.1) para generación de contenido. Groq ofrece alta velocidad y tier gratuito generoso, ideal para funcionalidades de asistencia en tareas y proyectos |
| 2FA | Implementación custom | Autenticación de dos factores por email. Códigos de 6 dígitos con expiración, almacenados en base de datos, enviados vía email. Habilitado por defecto para todos los usuarios |
| Migraciones | TypeORM Migrations | Sistema de migraciones integrado de TypeORM para versionado de esquema de base de datos. Permite cambios controlados y reversibles del esquema |
| Calidad de Código | Husky + lint-staged | Git hooks automatizados con Husky para ejecutar lint-staged en pre-commit. Formatea y corrige automáticamente archivos modificados (Prettier + ESLint) antes de cada commit, asegurando consistencia de código en el repositorio |

---

## Arquitectura

### Estructura del Backend

```
backend/
├── src/
│   ├── config/          # Configuraciones centralizadas
│   │   ├── constants.ts # Constantes (rate limits, mensajes HTTP, configuración AI)
│   │   ├── database.ts  # Configuración TypeORM
│   │   └── swagger.ts   # Configuración Swagger/OpenAPI
│   ├── controllers/     # Controladores HTTP (manejo de requests/responses)
│   ├── services/        # Lógica de negocio (separada de HTTP)
│   ├── models/          # Entidades TypeORM (definición de esquema)
│   ├── routes/          # Definición de rutas y validaciones
│   ├── middleware/      # Middlewares (auth, rate limiting, validation)
│   ├── utils/           # Utilidades reutilizables
│   │   ├── env.ts       # Helpers para variables de entorno
│   │   ├── errors.ts    # Manejo centralizado de errores
│   │   ├── jwt.ts       # Utilidades JWT
│   │   ├── logger.ts    # Configuración Pino
│   │   ├── permissions.ts # Sistema de permisos basado en roles
│   │   └── validators.ts # Validadores reutilizables
│   ├── migrations/      # Migraciones de base de datos
│   ├── scripts/         # Scripts utilitarios
│   └── app.ts           # Punto de entrada de la aplicación
```

**Razón de esta estructura:**

La arquitectura sigue el patrón MVC (Model-View-Controller) adaptado para APIs REST:

- **Controllers**: Manejan la capa HTTP, validan requests, y formatean responses. No contienen lógica de negocio.
- **Services**: Contienen toda la lógica de negocio, acceso a datos, y reglas de negocio. Son independientes de Express.
- **Models**: Definen el esquema de base de datos usando decoradores TypeORM. Incluyen relaciones y validaciones a nivel de modelo.
- **Routes**: Definen endpoints y aplican middlewares. Mantienen las rutas organizadas por dominio (auth, projects, tasks).
- **Middleware**: Funcionalidad transversal reutilizable (autenticación, rate limiting, validación).
- **Utils**: Funciones puras y helpers que no dependen del contexto de la aplicación.

Esta separación facilita:
- Testing: Los servicios pueden testearse sin necesidad de Express
- Mantenibilidad: Cambios en lógica de negocio no afectan la capa HTTP
- Escalabilidad: Fácil agregar nuevos endpoints o modificar existentes
- Reutilización: Servicios pueden usarse desde diferentes contextos (CLI, workers, etc.)

### Estructura del Frontend

```
frontend/
├── src/
│   ├── components/      # Componentes reutilizables
│   │   ├── ui/         # Componentes UI base (Pagination, Tooltip)
│   │   ├── layout/     # Componentes de layout (Sidebar, MainLayout)
│   │   ├── dashboard/  # Componentes específicos del dashboard
│   │   ├── tasks/      # Componentes de tareas
│   │   └── projects/   # Componentes de proyectos
│   ├── pages/          # Páginas/Vistas principales
│   ├── hooks/          # Custom hooks reutilizables
│   ├── store/          # Estado global (Zustand)
│   ├── services/       # Servicios API (llamadas HTTP)
│   ├── types/          # Definiciones TypeScript
│   ├── utils/          # Utilidades
│   ├── constants/      # Constantes centralizadas
│   └── tests/          # Configuración de tests
```

**Razón de esta estructura:**

Organización por tipo de archivo y dominio:

- **Components**: Separados por dominio (dashboard, tasks, projects) y tipo (ui, layout). Facilita encontrar componentes relacionados.
- **Pages**: Cada página es un componente que orquesta otros componentes. Representa una ruta completa.
- **Services**: Abstracción de llamadas API. Cada servicio corresponde a un dominio del backend (auth, projects, tasks).
- **Store**: Estado global mínimo (solo autenticación). El resto del estado se maneja con React Query.
- **Hooks**: Lógica reutilizable que puede compartirse entre componentes.
- **Constants**: Valores configurables centralizados (rutas, colores, límites de formularios).

Esta estructura:
- Facilita la navegación: Desarrolladores encuentran código rápidamente
- Promueve reutilización: Componentes y hooks claramente separados
- Escala bien: Fácil agregar nuevas features sin afectar código existente
- Alinea con convenciones de React: Estructura familiar para desarrolladores React

---

## Diseño de Base de Datos

### Elección: MySQL

**Razones:**

1. **Relaciones complejas**: El dominio requiere relaciones many-to-many (proyectos-colaboradores, tareas-proyectos) y one-to-many (proyectos-tareas, usuarios-proyectos). MySQL maneja estas relaciones de forma eficiente con JOINs.

2. **Consistencia de datos**: Las reglas de negocio requieren integridad referencial (un proyecto debe existir para crear una tarea, un colaborador debe ser usuario válido). Las foreign keys de MySQL garantizan esta consistencia.

3. **Consultas complejas**: El dashboard requiere agregaciones (COUNT, GROUP BY) y filtros avanzados. MySQL optimiza estas consultas mejor que MongoDB.

4. **Ecosistema maduro**: TypeORM tiene mejor soporte para MySQL que para MongoDB, con migraciones más robustas.

5. **Rendimiento**: Para aplicaciones con muchas lecturas y escrituras estructuradas, MySQL ofrece mejor rendimiento que MongoDB.

### Schema/Modelos

**Entidades principales:**

1. **User**: Usuarios del sistema
   - Campos: id (UUID), email (único), password (hasheado), name, role (USER/ADMIN/SUPERADMIN), createdAt, updatedAt
   - Índices: email (único), role (para consultas por rol)

2. **Project**: Proyectos
   - Campos: id (UUID), name, description, createdById (FK a User), createdAt, updatedAt
   - Relaciones: belongsTo User (creator), hasMany Tasks, hasMany ProjectCollaborators

3. **ProjectCollaborator**: Tabla de unión para colaboradores
   - Campos: projectId (FK), userId (FK), role (owner/collaborator), joinedAt
   - Primary Key compuesta: (projectId, userId)
   - Índices: userId (para consultas de proyectos del usuario), projectId (para consultas de colaboradores)

4. **Task**: Tareas
   - Campos: id (UUID), title, description, projectId (FK), assignedToId (FK nullable), status (pendiente/en_progreso/completada), priority (baja/media/alta), dueDate (nullable), createdAt, updatedAt
   - Relaciones: belongsTo Project, belongsTo User (assignedTo)
   - Índices: projectId, assignedToId, status, priority, dueDate (para filtros y ordenamiento)

5. **PasswordResetToken**: Tokens de recuperación de contraseña
   - Campos: id (UUID), userId (FK), token (único), expiresAt, createdAt
   - Índices: token (único), userId

6. **AIContent**: Historial de contenido generado por IA
   - Campos: id (UUID), userId (FK), contentType (task/project), contentId (UUID), generatedContent (JSON), usageCount, createdAt
   - Índices: userId, contentType, contentId

**Decisiones importantes:**

- **Normalización**: Base de datos normalizada hasta 3NF. Evita redundancia y mantiene consistencia. La tabla `ProjectCollaborator` evita duplicar información de colaboradores.

- **Índices**: 
  - Índices en foreign keys para mejorar JOINs
  - Índices en campos de filtrado frecuente (status, priority, dueDate en Tasks)
  - Índice único en email para búsquedas rápidas de usuarios
  - Índice compuesto en (projectId, userId) para consultas de colaboradores

- **Relaciones**:
  - `Project.createdById` → `User.id`: Un proyecto tiene un creador
  - `ProjectCollaborator` (many-to-many): Un proyecto tiene muchos colaboradores, un usuario puede estar en muchos proyectos
  - `Task.projectId` → `Project.id`: Una tarea pertenece a un proyecto
  - `Task.assignedToId` → `User.id`: Una tarea puede estar asignada a un usuario (nullable)

- **UUIDs vs Auto-increment**: Se usan UUIDs para IDs. Ventajas: no revelan información sobre cantidad de registros, seguros para APIs públicas, permiten generar IDs en el cliente. Desventaja: ligeramente más lentos que integers, pero aceptable para este caso de uso.

- **Soft deletes**: No implementados. Las eliminaciones son físicas. Para producción, considerar soft deletes para auditoría.

- **Migraciones**: Sistema de migraciones TypeORM implementado para versionado del esquema. Las migraciones se ejecutan manualmente con `npm run migration:run`. Incluye migraciones para: creación de tablas iniciales, campos de 2FA, tabla de password reset tokens, tabla de contenido AI, y campo de rol de usuario.

---

## Seguridad

### Implementaciones de Seguridad

- **Hash de contraseñas**: bcrypt con 10 salt rounds
  - Razón: bcrypt es el estándar de la industria, resistente a ataques de fuerza bruta, y 10 rounds ofrece buen balance entre seguridad y rendimiento.

- **JWT**: Tokens con expiración configurable (default: 24h)
  - Configuración: `JWT_EXPIRES_IN` variable de entorno
  - Razón: 24 horas es un balance entre seguridad y UX. Tokens más cortos requieren más logins, más largos aumentan riesgo si se comprometen.

- **Validación de inputs**: express-validator en backend, Zod en frontend
  - Estrategia: Validación en ambas capas. Backend valida siempre (única fuente de verdad), frontend valida para mejor UX (feedback inmediato).

- **CORS**: Configurado para permitir solo el origen del frontend
  - Configuración: `FRONTEND_URL` variable de entorno, `credentials: true` para cookies/tokens
  - Razón: Previene ataques CSRF y solo permite requests desde el frontend autorizado.

- **Headers de seguridad**: Helmet.js configurado
  - Implementación: `app.use(helmet())` aplica headers por defecto (X-Content-Type-Options, X-Frame-Options, etc.)
  - Razón: Protege contra vulnerabilidades comunes (XSS, clickjacking, MIME sniffing).

- **Rate limiting**: Múltiples niveles de rate limiting
  - General: 100 requests/15min (configurable)
  - Autenticación: 10 requests/15min (más estricto)
  - 2FA: 5 requests/5min (muy estricto)
  - IA: 10 requests/15min (control de costos)
  - Razón: Previene ataques de fuerza bruta, DDoS, y abuso de recursos costosos (IA).

- **SQL Injection Protection**: TypeORM con queries parametrizadas
  - Razón: TypeORM usa prepared statements automáticamente. Nunca se concatenan valores directamente en queries.

- **Role-Based Access Control (RBAC)**: Sistema de permisos con roles
  - Roles: USER, ADMIN, SUPERADMIN
  - Implementación: Funciones de permisos centralizadas en `utils/permissions.ts`
  - Razón: Permisos granulares y fáciles de mantener. Un solo lugar para cambiar lógica de permisos.

### Consideraciones Adicionales

- **2FA habilitado por defecto**: Todos los usuarios deben verificar código por email al hacer login. Implementación custom con códigos de 6 dígitos generados aleatoriamente, almacenados en la base de datos con expiración configurable (default: 10 minutos). Los códigos se envían vía email usando Nodemailer. Aumenta seguridad significativamente sin depender de apps externas como Google Authenticator.

- **Sistema de emails**: Implementado con Nodemailer para múltiples propósitos:
  - Códigos de verificación 2FA
  - Recuperación de contraseña (con enlaces seguros con tokens únicos)
  - Confirmación de cambio de contraseña
  - Notificaciones de colaboradores agregados a proyectos
  - Modo test con Ethereal Email cuando no hay credenciales SMTP configuradas
  - Templates HTML personalizados con estilos inline para compatibilidad con clientes de email
  - Configuración flexible: Gmail SMTP en producción, Ethereal Email en desarrollo/test

- **Integración con IA**: Implementada con Groq SDK (Llama 3.1 - modelo llama-3.1-8b-instant) para generación de contenido:
  - Generación de descripciones profesionales para proyectos
  - Generación de User Stories, Criterios de Aceptación y Subtareas para tareas (requiere título)
  - Historial de contenido generado almacenado en base de datos (tabla `ai_contents`)
  - Límites de uso por usuario (configurable mediante `AI_MAX_USAGE_PER_DAY`, default: 100)
  - Rate limiting específico para endpoints de IA (10 requests/15min)
  - Manejo de errores cuando la API de Groq no está disponible (fallback graceful)
  - Tracking de uso para control de costos

- **Migraciones de base de datos**: Sistema de migraciones TypeORM implementado para versionado del esquema:
  - Migraciones para creación de tablas iniciales (users, projects, tasks, project_collaborators)
  - Migraciones para funcionalidades adicionales (2FA fields, password_reset_tokens, ai_contents, user roles)
  - Migraciones idempotentes y reversibles
  - Ejecución manual con `npm run migration:run` (no automática en producción)
  - Script dedicado (`scripts/runMigrations.ts`) para ejecución controlada

- **Selección explícita de campos**: En queries TypeORM, se usa `select` para no exponer campos sensibles (passwords) incluso si hay bugs en el código.

- **Logging de seguridad**: Intentos de autenticación fallidos, tokens inválidos, y accesos no autorizados se registran con Pino para auditoría.

- **Session timeout**: Frontend implementa timeout de sesión (30 minutos de inactividad) para cerrar sesiones abandonadas.

- **Password requirements**: Contraseñas deben tener mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial. Validación en frontend y backend.

---

## Decisiones de UI/UX

### Framework/Librería de UI

**Elegí**: TailwindCSS (utility-first) sin librería de componentes

**Razón**: 

- Desarrollo rápido: No necesito crear componentes desde cero, pero tengo control total sobre el diseño
- Bundle size: Tailwind purga CSS no usado, resultando en bundles pequeños
- Consistencia: Utilidades predefinidas (espaciado, colores) garantizan diseño consistente
- Flexibilidad: Fácil crear componentes custom sin estar limitado por estilos de una librería
- Alternativas consideradas: Material-UI (muy pesado, difícil customizar), Ant Design (muy opinado), Chakra UI (buena opción, pero Tailwind ofrece más control)

### Patrones de Diseño

- **Responsive Design**: Mobile-first approach
  - Breakpoints de Tailwind: `sm:`, `md:`, `lg:`
  - Sidebar colapsable en móvil, expandible en desktop
  - Grids adaptativos: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`

- **Loading States**: Skeletons en lugar de spinners
  - Razón: Skeletons muestran estructura de contenido, mejor UX que spinners genéricos
  - Implementación: Componente `Skeleton` reutilizable con variantes

- **Error Handling**: Múltiples niveles
  - Toast notifications para errores de acción (crear, editar, eliminar)
  - Páginas de error dedicadas (404, 500) con mensajes claros
  - Error boundaries en React para capturar errores de renderizado
  - Mensajes de error descriptivos del backend

- **Feedback Visual**: React Hot Toast
  - Success: Verde, duración corta (3s)
  - Error: Rojo, duración larga (5s)
  - Posición: Top-right (no interfiere con contenido principal)

### Decisiones de UX

1. **Múltiples vistas de tareas**: Grid, Lista, y Kanban Board
   - Razón: Diferentes usuarios prefieren diferentes formas de visualizar tareas. Grid para overview, Lista para detalles, Kanban para flujo de trabajo.
   - Persistencia: Preferencia guardada en localStorage

2. **Filtros sincronizados con URL**: Los filtros se reflejan en query params
   - Razón: Permite compartir URLs con filtros aplicados, bookmarking, y navegación con botón atrás/adelante del navegador

3. **Vista Kanban**: Visualización de tareas por columnas de estado
   - Implementación actual: Vista visual con tres columnas (Pendiente, En Progreso, Completada) que muestra las tareas organizadas por estado

4. **Auto-refresh en Dashboard**: React Query refetch automático cada 5 minutos
   - Razón: Datos siempre actualizados sin necesidad de refrescar manualmente

5. **Validación en tiempo real**: Feedback inmediato en formularios
   - Razón: Mejor UX, usuarios ven errores antes de enviar

6. **Confirmaciones para acciones destructivas**: Modal de confirmación antes de eliminar
   - Razón: Previene eliminaciones accidentales

---

## Testing

### Estrategia de Testing

**Backend:**

- **Tests unitarios**: Servicios y utilidades
  - `authService.test.ts`: Tests de registro, login, y obtención de perfil
  - `projectService.test.ts`: Tests de CRUD de proyectos y colaboradores
  - `jwt.test.ts`: Tests de generación y verificación de tokens

- **Tests de integración**: Rutas HTTP
  - `authRoutes.test.ts`: Tests de endpoints de autenticación con supertest

- **Herramientas**: Jest, Supertest, mocks de TypeORM y bcrypt

- **Cobertura objetivo**: 70% (configurado en `jest.config.js`)

**Frontend:**

- **Tests de componentes**: Componentes críticos
  - `Login.test.tsx`: Tests de formulario de login, validación, y flujo de autenticación
  - `StatCard.test.tsx`: Tests de componente de estadísticas

- **Herramientas**: Vitest, Testing Library, happy-dom

- **Cobertura objetivo**: 70% (configurado en `vitest.config.ts`)

### Cobertura

- **Backend**: ~60-70% (estimado)
- **Frontend**: ~40-50% (estimado)

**Razón del nivel de cobertura:**

Dado el tiempo limitado para la entrega de la evaluacion, prioricé:
1. Funcionalidades críticas (autenticación, CRUD principal)
2. Lógica de negocio compleja (servicios)
3. Componentes con interacción de usuario (formularios)

Idealmente se debe aumentar cobertura a >80% y agregar tests E2E, usando por ejemplo Cypress.

---

## Docker

### Implementación

- **Dockerfile backend**: Multi-stage build
  - Stage 1 (builder): Instala dependencias y compila TypeScript
  - Stage 2 (production): Copia solo artefactos necesarios, instala solo dependencias de producción
  - Base: `node:22-alpine` (imagen ligera)
  - Usuario no-root: Creado usuario `nodejs` para seguridad
  - Health check: Verifica que el servidor responda en `/health`

- **Dockerfile frontend**: Multi-stage build
  - Stage 1 (builder): Instala dependencias y compila con Vite
  - Stage 2 (production): Usa `nginx:alpine` para servir archivos estáticos
  - Configuración Nginx: SPA routing, gzip compression, cache headers

- **docker-compose.yml**: Orquestación completa
  - Servicios: mysql, backend, frontend
  - Networks: Red aislada `taskflow-network`
  - Volumes: Persistencia de datos MySQL
  - Health checks: Todos los servicios tienen health checks
  - Dependencies: Frontend y backend esperan a que MySQL esté saludable

**Decisiones:**

- **Alpine Linux**: Imágenes base minimalistas reducen tamaño de imágenes (~50MB vs ~200MB con Debian)
- **Multi-stage builds**: Reduce tamaño final de imágenes eliminando dependencias de desarrollo y código fuente
- **Usuario no-root**: Mejora seguridad, contenedores no corren como root
- **Health checks**: Permiten a Docker Compose verificar que servicios estén listos antes de iniciar dependientes

---

## Optimizaciones

### Backend

1. **Query optimization**: Uso de `select` para limitar campos retornados
   - Razón: Reduce tráfico de red y memoria usada
   - Ejemplo: `select: ["id", "email", "name"]` en lugar de retornar todo el objeto User

2. **Paginación en todas las listas**: Limita resultados y reduce carga en base de datos
   - Default: 10 items por página, máximo 100

3. **Índices en base de datos**: Mejoran performance de consultas frecuentes
   - Índices en foreign keys, campos de filtrado, y campos de ordenamiento

4. **Logging estructurado**: Pino con niveles configurables
   - En producción: Solo logs de nivel `info` y superior
   - En desarrollo: Todos los niveles incluyendo `debug`

5. **Rate limiting**: Previene abuso y reduce carga en servidor

### Frontend

1. **Code splitting**: Lazy loading de páginas con `React.lazy()`
   - Razón: Reduce bundle inicial, carga páginas solo cuando se necesitan
   - Implementación: Todas las páginas cargadas con `lazy()` en `App.tsx`

2. **React Query caching**: Caché inteligente reduce llamadas API
   - Stale time: 5 minutos (datos considerados frescos por 5 min)
   - Cache time: Infinito (datos en caché hasta que se invalidan)
   - Invalidación: Automática después de mutations

3. **Optimistic updates**: UI se actualiza inmediatamente antes de confirmación del servidor
   - Ejemplo: Al crear una tarea, aparece en la lista antes de que el servidor confirme

4. **Bundle analysis**: Vite muestra análisis de bundle en build
   - Permite identificar dependencias pesadas

5. **Tree shaking**: Vite elimina código no usado automáticamente

---

## Desafíos y Soluciones

### Desafío 1: Manejo de GROUP BY con MySQL strict mode

**Problema:**
Al implementar filtros de "ordenar por cantidad de colaboradores" y "mínimo de colaboradores", las queries con `GROUP BY` fallaban con error `ER_WRONG_FIELD_WITH_GROUP` debido a `sql_mode=only_full_group_by` de MySQL.

**Solución:**
En lugar de seleccionar todas las columnas de `collaborators` en el query con `GROUP BY`, se hace solo un `LEFT JOIN` (sin `SELECT`) para contar, y luego se cargan los colaboradores en una segunda query después de obtener los proyectos.

**Aprendizaje:**
MySQL strict mode requiere que todas las columnas en `SELECT` estén en `GROUP BY` o sean agregadas. Para queries complejas con `GROUP BY`, es mejor separar la lógica: primero obtener IDs con agregaciones, luego cargar datos completos.

### Desafío 2: Compatibilidad jsdom/parse5 en tests frontend

**Problema:**
Tests fallaban con error `require() of ES Module parse5 not supported` al usar `jsdom` como environment en Vitest.

**Solución:**
Cambiar environment de `jsdom` a `happy-dom` en `vitest.config.ts`. `happy-dom` es más ligero y compatible con módulos ES.

**Aprendizaje:**
No todas las librerías de testing son compatibles entre sí. `happy-dom` es una alternativa más moderna y ligera a `jsdom` para tests de React.

### Desafío 3: Manejo de estado de autenticación y caché de React Query

**Problema:**
Al cambiar de usuario (logout/login), React Query mantenía datos del usuario anterior en caché, causando que se mostraran datos incorrectos.

**Solución:**
Implementar tracking de `previousUserId` en el store de Zustand. Cuando cambia el `userId`, se limpia todo el caché de React Query con `queryClient.clear()`.

**Aprendizaje:**
El estado de autenticación debe estar sincronizado con el caché de datos. Al cambiar de usuario, es crítico limpiar caché para evitar mostrar datos de otro usuario.

### Desafío 4: Rate limiting en diferentes contextos

**Problema:**
Necesitaba diferentes límites de rate limiting para diferentes endpoints (general, autenticación, 2FA, IA) con configuración flexible.

**Solución:**
Crear múltiples instancias de `express-rate-limit` con configuración específica:
- `generalLimiter`: Para todas las rutas
- `loginLimiter` / `registerLimiter`: Para autenticación
- `twoFactorLimiter`: Más estricto para 2FA
- `aiLimiter`: Para control de costos de IA

Cada uno configurable mediante variables de entorno con valores por defecto.

**Aprendizaje:**
Rate limiting debe ser granular. Diferentes endpoints tienen diferentes necesidades de protección. La configuración mediante variables de entorno permite ajustar sin cambiar código.

---

## Trade-offs

### Trade-off 1: MySQL vs MongoDB

**Opciones consideradas:**
- Opción A: MySQL (relacional)
- Opción B: MongoDB (NoSQL)

**Elegí**: MySQL

**Razón:**
- **Ganado**: Relaciones complejas manejadas eficientemente, integridad referencial garantizada, consultas complejas optimizadas, ecosistema TypeORM más maduro
- **Sacrificado**: Escalabilidad horizontal más fácil de MongoDB (pero considero no requerida para este proyecto)

Para este dominio (proyectos, tareas, usuarios con relaciones claras), MySQL es la mejor opción.

### Trade-off 2: Zustand vs Redux vs Context API

**Opciones consideradas:**
- Opción A: Zustand
- Opción B: Redux Toolkit
- Opción C: Context API

**Elegí**: Zustand

**Razón:**
- **Ganado**: Menos boilerplate que Redux, más simple que Context API para estado global, perfecto para estado pequeño (solo autenticación), mejor performance que Context API
- **Sacrificado**: Ecosistema más pequeño que Redux (pero no necesario), menos herramientas de debugging (pero suficientes)

Para estado global mínimo (solo autenticación), Zustand es la opción más pragmática.

### Trade-off 3: React Query vs SWR vs Fetch manual

**Opciones consideradas:**
- Opción A: TanStack React Query
- Opción B: SWR
- Opción C: Fetch manual con useState/useEffect

**Elegí**: React Query

**Razón:**
- **Ganado**: Caché inteligente automático, refetch automático, optimistic updates, mejor DX, más features que SWR
- **Sacrificado**: Bundle size ligeramente mayor que SWR (pero aceptable), curva de aprendizaje (pero documentación excelente)

React Query ofrece la mejor experiencia de desarrollo y manejo de estado del servidor.

### Trade-off 4: Multi-stage Docker builds vs Single-stage

**Opciones consideradas:**
- Opción A: Multi-stage build
- Opción B: Single-stage build

**Elegí**: Multi-stage build

**Razón:**
- **Ganado**: Imágenes finales más pequeñas (solo artefactos de producción), mejor seguridad (sin herramientas de desarrollo), builds más rápidos en CI/CD (caché de stages)
- **Sacrificado**: Dockerfiles más complejos (pero la complejidad es manejable)

Para producción, multi-stage builds son esenciales para optimizar tamaño y seguridad.

---

## Mejoras Futuras

Si tuviera más tiempo, implementaría:

1. **Drag & Drop en Kanban Board**
   - Descripción: Implementar funcionalidad de arrastrar y soltar tarjetas entre columnas para cambiar el estado de las tareas
   - Beneficio: Interacción más intuitiva, reduce clicks, mejora productividad y UX
   - Tiempo estimado: 1-2 horas
   - Librería sugerida: Puedo usar @dnd-kit/core (moderna, accesible, compatible con React 18)

2. **Tests E2E con Cypress**
   - Descripción: Tests end-to-end que cubran flujos completos (registro → login → crear proyecto → crear tarea)
   - Beneficio: Confianza en que la aplicación funciona correctamente de extremo a extremo
   - Tiempo estimado: 2-4 horas

3. **WebSockets para actualizaciones en tiempo real**
   - Descripción: Notificaciones en tiempo real cuando otros usuarios crean/editan tareas o proyectos
   - Beneficio: Mejor experiencia colaborativa, usuarios ven cambios inmediatamente
   - Tiempo estimado: 2-4 horas

4. **Sistema de comentarios en tareas**
   - Descripción: Usuarios pueden comentar en tareas para discusión
   - Beneficio: Mejor comunicación entre colaboradores
   - Tiempo estimado: 2-4 horas

5. **Exportación de datos (PDF, Excel)**
   - Descripción: Exportar listas de proyectos/tareas a PDF o Excel
   - Beneficio: Reportes y análisis offline
   - Tiempo estimado: 2-4 horas

6. **Búsqueda global avanzada**
   - Descripción: Búsqueda que cubra proyectos, tareas, y usuarios en toda la aplicación
   - Beneficio: Encontrar información rápidamente
   - Tiempo estimado: 1-2 horas

7. **Soft deletes y auditoría**
   - Descripción: No eliminar registros físicamente, marcar como eliminados. Tabla de auditoría para cambios
   - Beneficio: Recuperación de datos, trazabilidad de cambios
   - Tiempo estimado: 1-3 horas

8. **Notificaciones push en navegador**
   - Descripción: Notificaciones del navegador cuando se asignan tareas o se menciona al usuario
   - Beneficio: Usuarios no necesitan estar en la aplicación para recibir notificaciones
   - Tiempo estimado: 2-4 horas

---

## Recursos Consultados

Lista de recursos consultados durante el desarrollo:

- [TypeORM Documentation](https://typeorm.io/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [Docker Multi-stage Builds](https://docs.docker.com/build/building/multi-stage/)
- [React Testing Library](https://testing-library.com/react)
- [Vite Documentation](https://vitejs.dev/)
- [MySQL 8.0 Documentation](https://dev.mysql.com/doc/refman/8.0/en/)

---

## Reflexión Final

### ¿Qué salió bien?

1. **Arquitectura sólida**: La separación de responsabilidades (controllers, services, models) facilitó el desarrollo y testing. Cambios en lógica de negocio no afectaron la capa HTTP.

2. **TypeScript estricto**: El tipado estricto capturó muchos errores en tiempo de compilación, reduciendo bugs en runtime.

3. **React Query**: El manejo de estado del servidor fue mucho más simple y robusto que con useState/useEffect manual.

4. **Docker setup**: La configuración de Docker fue relativamente sencilla y el multi-stage build resultó en imágenes optimizadas.

5. **Sistema de permisos**: Centralizar permisos en `utils/permissions.ts` hizo fácil agregar nuevos roles o modificar lógica de acceso.

### ¿Qué mejorarías?

1. **Testing**: Aumentaría significativamente la cobertura de tests. Prioricé funcionalidad sobre testing, pero para producción necesitaría >80% de cobertura y tests E2E.

2. **Documentación**: Agregaría más JSDoc en servicios y funciones complejas. Algunas funciones tienen lógica que no es inmediatamente obvia.

3. **Error handling**: Mejoraría mensajes de error del backend para ser más específicos y útiles para debugging en producción.

4. **Performance**: Implementaría más optimizaciones como:
   - Caché de Redis para queries frecuentes
   - Paginación con cursor en lugar de offset para mejor performance con muchos datos
   - Lazy loading de relaciones en TypeORM

### ¿Qué aprendiste?

1. **TypeORM avanzado**: Reforcé el uso de query builders y migraciones para versionado de esquema. Implementé separación de queries con GROUP BY para evitar problemas con MySQL strict mode.

2. **React Query patterns**: Implementé patrones avanzados como optimistic updates, invalidación inteligente de caché, y manejo de estado del servidor. Configuré stale times y cache management para sincronización con estado de autenticación.

3. **Seguridad práctica**: Implementé múltiples capas de seguridad (rate limiting, 2FA por email, RBAC). Diseñé un sistema robusto balanceando seguridad y UX, incluyendo implementación custom de 2FA sin depender de servicios externos.

4. **Arquitectura escalable**: Estructuré el código siguiendo patrones MVC y separación de responsabilidades para mantener el proyecto organizado y extensible, incluso con tiempo limitado.

5. **Integración de servicios externos**: Integré la funcionalidad de IA con Groq SDK, implementando manejo de errores, rate limiting, y almacenamiento de historial para controlar el uso y costos.

---

## Capturas de Pantalla

Las siguientes capturas de pantalla muestran las funcionalidades principales de la aplicación.

### Login
![Login](./screenshots/login.png)

### Dashboard
![Dashboard](./screenshots/dashboard.png)
![Dashboard2](./screenshots/dashboard2.png)

### Lista de Proyectos
![Projects](./screenshots/projects.png)

### Vista de Tareas - Kanban
![Tasks Kanban](./screenshots/tasks-kanban.png)

### Vista de Tareas - Grid
![Tasks Grid](./screenshots/tasks-grid.png)

### Vista de Tareas - Lista
![Tasks List](./screenshots/tasks-list.png)

### Detalle de Proyecto
![Project Detail](./screenshots/project-detail.png)

### Formulario de Tarea con IA
![Task Form AI](./screenshots/task-form-ai.png)

### Registro de Usuario
![Register](./screenshots/register.png)

### Verificación 2FA
![Two Factor Auth](./screenshots/two-factor-auth.png)

### Gestión de Usuarios (Admin)
![User Management](./screenshots/user-management.png)

### Formulario de Crear Proyecto
![Create Project](./screenshots/create-project.png)

### Recuperación de Contraseña
![Reset Password](./screenshots/reset-password.png)
![Reset Password 2](./screenshots/reset-password2.png)

### Página de Error 404
![Error 404](./screenshots/error-404.png)
![Error 500](./screenshots/error-500.png)

### Swagger API Documentation
![Swagger](./screenshots/swagger.png)

---

