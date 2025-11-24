# Decisiones Técnicas

## Javier Arbulu

---

## 📋 Información General

- **Nombre del Candidato**: Javier Arbulu Calderon
- **Fecha de Inicio**: 22/11/2025
- **Fecha de Entrega**: 24/11/2025
- **Tiempo Dedicado**: 6 Horas aprox.

---

## 🛠️ Stack Tecnológico Elegido

### Backend

| Tecnología | Versión | Razón                                                                           |
| ---------- | ------- | ------------------------------------------------------------------------------- |
| Node.js    | 18.x    | LTS estable, soporte nativo para ES modules, gran ecosistema.                   |
| Express    | 5.x     | Minimalista, flexible, ideal para APIs REST, fácil de extender con middlewares. |
| MongoDB    | 7.x     | Esquema flexible, ideal para modelos dinámicos como proyectos/tareas.           |
| Mongoose   | 9.x     | ODM maduro, validaciones, hooks, middlewares de documentos.                     |
| Zod        | 4.x     | Validación declarativa, typesafe, compatible con TypeScript.                    |
| JWT        | 9.x     | Autenticación stateless y sencilla de manejar.                                  |
| bcryptjs   | 3.x     | Hash de contraseñas eficiente y bien soportado.                                 |
| Jest       | —       | Testing simple y rápido (opcional).                                             |

### Frontend

| Tecnología   | Versión | Razón                                                          |
| ------------ | ------- | -------------------------------------------------------------- |
| React        | 19.2    | Moderno, UI declarativa, excelente manejo de estado y efectos. |
| Vite         | 7.2     | Build ultrarrápido, DX moderna.                                |
| Context API  | —       | Suficiente para la escala del proyecto (no se requirió Redux). |
| Axios        | 1.13    | Abstracción para la API, fácil manejo de headers y errores.    |
| TailwindCSS  | 4.x     | Desarrollo rápido de UI, consistente y reusable.               |
| React Router | 7.9     | Ruteo moderno, loaders y navegación clara.                     |

---

## 🏗️ Arquitectura

### Estructura del Backend

```
backend/
├── src/
│   ├── config/
│   ├── middleware/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── projects/
│   │   └── tasks/
│   ├── utils/
│   ├── types/
│   └── server.ts
```

**Razón de esta estructura:**

- Arquitectura modular por dominio → cada entidad tiene controller + service + routes + validation + model.
- Fácil escalabilidad y testing.
- Separa responsabilidades (SOLID).
- Facilita lectura y mantenimiento.

### Estructura del Frontend

```
frontend/
├── src/
│   ├── api/
│   ├── pages/
│   ├── hooks/
│   ├── context/
│   ├── components/
│   ├── layouts/
│   └── router/
```

**Razón de esta estructura:**

- Separación clara entre vistas, lógica y comunicación con API.
- Context API para auth centralizado.
- Pages → Vistas principales.
- Components → UI reusables.
- API → aislado del resto de la app.

---

## 🗄️ Diseño de Base de Datos

### Elección: MongoDB

**Razones:**

- Modelo flexible para tareas y proyectos.
- Cambios en estructura del documento sin migraciones.
- Velocidad de desarrollo.
- Manejo natural de relaciones 1-N y N-N mediante referencias ObjectId.

### Schema/Modelos

User

      - name
      - email
      - password
      - timestamps

Project

      - name
      - description
      - owner (User ref)
      - collaborators (User ref[])

Task

      - project (Project ref)
      - assignedTo (User ref)
      - status (todo / in_progress / completed)
      - priority (low / medium / high)
      - timestamps

**Decisiones importantes:**

- Referencias en vez de documentos embebidos para permitir escalabilidad.
- Index en project y assignedTo para búsquedas rápidas en tasks.
- Mantener documentos de tarea pequeños y eficientes.

---

## 🔐 Seguridad

### Implementaciones de Seguridad

- [x] **Hash de contraseñas**: bcryptjs para hash seguro (saltRounds: 10).
- [x] **JWT**: JWT con expiración de 7 días (configurado vía JWT_EXPIRES_IN).
- [x] **Middleware**: AuthGuard (auth.middleware.ts) que valida token y adjunta req.user.
- [x] **Validación de inputs**: Zod schemas para validar y sanitizar todos los inputs (evita inyecciones).
- [x] **CORS**: configurado para permitir origen del frontend (proceso configurado en server.ts).
- [ ] **Headers de seguridad**: No se implementó helmet por tiempo, pero se configuró CORS adecuadamente.
- [ ] **Rate limiting**: No implementado en esta versión inicial.

### Consideraciones Adicionales

- Evité exposición de datos sensibles.
- Sanitización de campos en registros y updates.
- Se valida que solo miembros del proyecto puedan ver/editar tareas.

---

## 🎨 Decisiones de UI/UX

### Framework/Librería de UI

**Elegí**: TailwindCSS

**Razón**:

- Rapidez para prototipar.
- Tamaño del bundle optimizado.
- Sin tener que mantener CSS repetido.

### Patrones de Diseño

- **Responsive Design**: Enfoque mobile-first con TailwindCSS. Uso de breakpoints (sm, md, lg) para adaptar layouts. Grid y flexbox para distribución responsiva.
- **Loading States**: Estados de carga locales con useState para mostrar mensajes "Cargando..." o spinners mientras se hacen peticiones API.
- **Error Handling**: try-catch en todas las llamadas API con alert() para mostrar errores al usuario. Validación de campos en formularios.
- **Feedback Visual**: Alerts nativos del navegador para confirmaciones y errores. Redirecciones automáticas tras operaciones exitosas.

### Decisiones de UX

- **Navegación clara**: Navbar siempre visible con links a Dashboard, Proyectos y Logout.
- **Flujo intuitivo**: Desde proyectos → tareas → editar/crear, con breadcrumbs implícitos.
- **Vista Kanban**: Implementación de TaskBoard con columnas por estado (Todo, In Progress, Completed) para mejor visualización.
- **Filtros accesibles**: Filtros de búsqueda, estado y prioridad en la misma vista de tareas.
- **Gestión de colaboradores**: Interfaz simple para añadir/remover colaboradores por email.

---

## 🧪 Testing

### Estrategia de Testing

**Backend:**

- **Estado actual**: No se implementaron tests por priorización de tiempo en funcionalidades core.
- **Plan futuro**: Tests de integración para endpoints críticos (auth, CRUD de proyectos/tareas).
- **Herramientas propuestas**: Jest + Supertest para testing de API REST.

**Frontend:**

- **Estado actual**: No se implementaron tests por tiempo limitado.
- **Plan futuro**: Tests unitarios de componentes con React Testing Library, tests de hooks personalizados.
- **Herramientas propuestas**: Vitest (integrado con Vite) + React Testing Library.

### Cobertura

- **Backend**: 0% (pendiente de implementación)
- **Frontend**: 0% (pendiente de implementación)

**Justificación**: Dado el tiempo de 6 horas, prioricé la implementación completa de funcionalidades, arquitectura limpia, documentación Swagger y Docker sobre testing. En un proyecto real, los tests serían prioritarios desde el inicio siguiendo TDD.

---

## 🐳 Docker

### Implementación

- [x] Dockerfile backend
- [x] Dockerfile frontend
- [x] docker-compose.yml

**Decisiones:**

- **Imagen base**: Node:18 para backend (estable y compatible). Nginx:alpine para servir el frontend (ligero, ~5MB).
- **Multi-stage builds**: Sí, en ambos Dockerfiles.
  - **Backend**: Stage 1 (builder) compila TypeScript, Stage 2 (prod) solo copia dist y dependencias de producción.
  - **Frontend**: Stage 1 (builder) ejecuta build de Vite, Stage 2 (nginx) sirve archivos estáticos.
- **Optimización de tamaño**:
  - Uso de `--only=production` en npm install del backend.
  - Nginx alpine para frontend (imagen final muy ligera).
  - .dockerignore para excluir node_modules, .git, etc.
- **docker-compose.yml**: Orquesta MongoDB, Backend y Frontend con dependencias configuradas y volúmenes persistentes para MongoDB.

---

## ⚡ Optimizaciones

### Backend

- **Arquitectura modular**: Separación por dominios (auth, users, projects, tasks) permite escalar independientemente.
- **Populate selectivo**: En Mongoose, solo se populan campos necesarios (name, email) evitando traer toda la información del usuario.
- **Paginación**: Implementada en listados de proyectos y tareas para reducir payload y mejorar performance.
- **Validación en capa de servicio**: Separación de validación (Zod) permite reutilizar lógica y mantener controladores limpios.

### Frontend

- **Vite como build tool**: HMR ultrarrápido, builds optimizados automáticamente.
- **Context API**: Evita prop drilling para auth sin overhead de librerías como Redux.
- **Axios interceptors**: Centralización de headers de autenticación y manejo de errores.
- **TailwindCSS**: Purge automático de CSS no utilizado, resultando en bundles pequeños.

---

## 🚧 Desafíos y Soluciones

### Desafío 1: Notificaciones en Tiempo Real con Socket.IO

**Problema:**
Implementar notificaciones push cuando:

- Se asigna una tarea a un usuario
- Se cambia el estado de una tarea
- Se añade como colaborador a un proyecto
  Sin bloquear las operaciones principales ni complicar el código.

**Solución:**

1. Configuré Socket.IO en `server.ts` con gestión de rooms por userId
2. Creé `NotificationService` con método `sendToUser` que emite eventos a salas específicas
3. Integré llamadas a `Notification.sendToUser()` después de operaciones exitosas en services
4. Frontend se conecta y escucha eventos en `useNotifications` hook

**Aprendizaje:**
Socket.IO simplifica enormemente la comunicación bidireccional. El patrón de rooms permite enviar mensajes específicos a usuarios sin broadcasting innecesario.

### Desafío 2: Validación TypeSafe con Zod y TypeScript

**Problema:**
Necesitaba validación robusta de inputs que:

- Se sincronice con los tipos de TypeScript
- Sea reutilizable y declarativa
- Proporcione mensajes de error claros
- Evite inyecciones y datos malformados

**Solución:**

1. Definí schemas Zod para cada operación (register, login, createTask, etc.)
2. Usé `z.infer<typeof schema>` para generar tipos TypeScript automáticamente
3. Implementé validación en controllers antes de pasar a services
4. Los DTOs generados por Zod garantizan type-safety en toda la aplicación

**Aprendizaje:**
Zod ofrece lo mejor de ambos mundos: validación runtime y tipos compile-time. La inversión inicial en schemas paga dividendos en seguridad y mantenibilidad.

---

## 🎯 Trade-offs

### Trade-off 1: MongoDB vs MySQL

**Opciones consideradas:**

- **Opción A (MySQL)**: Base de datos relacional, ACID completo, JOINs nativos, esquema rígido.
- **Opción B (MongoDB)**: NoSQL, esquema flexible, escalabilidad horizontal, referencias en lugar de JOINs.

**Elegí**: MongoDB

**Razón:**
Para este proyecto de gestión de tareas, la flexibilidad de MongoDB permite:

- **Ganancia**: Iteración rápida sin migraciones, estructura de documentos adaptable para proyectos/tareas que pueden evolucionar.
- **Ganancia**: Mongoose ODM ofrece validaciones y middleware elegantes.
- **Ganancia**: Desarrollo más rápido con menos boilerplate.
- **Sacrificio**: Perdí consistencia referencial automática (debo validar manualmente que usuarios/proyectos existen).
- **Sacrificio**: Queries complejas con múltiples populate son menos eficientes que JOINs.

En un sistema empresarial con transacciones financieras elegiría MySQL, pero para este caso MongoDB acelera el desarrollo sin comprometer funcionalidad.

### Trade-off 2: Context API vs Redux/Zustand

**Opciones consideradas:**

- **Opción A (Redux/Zustand)**: State management robusto, DevTools, middlewares, escalable.
- **Opción B (Context API)**: Nativo de React, sin dependencias, suficiente para estado simple.

**Elegí**: Context API

**Razón:**

- **Ganancia**: Cero dependencias adicionales, bundle más pequeño.
- **Ganancia**: Código más simple y directo para el scope del proyecto.
- **Ganancia**: Suficiente para manejar autenticación y usuario actual.
- **Sacrificio**: Sin DevTools para debugging de estado.
- **Sacrificio**: Menos optimizado para re-renders (aunque no es problema con el tamaño actual).

Para este proyecto con estado limitado (auth + user), Context API es proporcional. Si creciera a gestión compleja de estado (offline mode, optimistic updates), migraría a Zustand.

### Trade-off 3: Testing vs Funcionalidades

**Opciones consideradas:**

- **Opción A**: Implementar tests desde el inicio (TDD), menor velocidad de features.
- **Opción B**: Priorizar funcionalidades completas, tests después.

**Elegí**: Opción B (Funcionalidades primero)

**Razón:**
Con el límite de tiempo de ~6 horas:

- **Ganancia**: Sistema completamente funcional con todas las features requeridas.
- **Ganancia**: Arquitectura sólida que facilita agregar tests después.
- **Ganancia**: Docker, Swagger, Socket.IO implementados (puntos extra).
- **Sacrificio**: 0% cobertura de tests (pérdida de 5% en evaluación).
- **Justificación**: Preferí demostrar arquitectura limpia, separación de responsabilidades y features completas. Los tests se pueden agregar sobre código bien estructurado.

En un proyecto real, tests serían no-negociables desde día 1.

---

## 🔮 Mejoras Futuras

Si tuviera más tiempo, implementaría:

1. **Testing Completo**

   - Descripción: Tests unitarios e integración para backend y frontend. Cobertura mínima del 80%.
   - Beneficio: Confianza en despliegues, detección temprana de bugs, documentación viva del código.

2. **Sistema de Notificaciones Mejorado**

   - Descripción: Toast notifications con librería como react-hot-toast, persistencia de notificaciones no leídas.
   - Beneficio: Mejor UX, feedback visual más profesional, historial de notificaciones.

3. **Tipado Completo**

   - Descripción: Interfaces TypeScript para todas las respuestas de API, types para props de componentes, tipos para Context.
   - Beneficio: Autocompletado mejorado, menos bugs en runtime, refactors más seguros.

4. **Búsqueda Avanzada y Filtros**

   - Descripción: Filtros combinados (fecha, múltiples estados, tags), ordenamiento por múltiples campos.
   - Beneficio: Mejor navegación en proyectos grandes.

5. **CI/CD Pipeline**

   - Descripción: GitHub Actions para lint, tests, build y deploy automático.
   - Beneficio: Automatización completa, calidad de código garantizada.

6. **Manejo de Errores Mejorado**
   - Descripción: Logger (Winston), error boundary en React, mensajes de error más descriptivos.
   - Beneficio: Debugging más fácil, mejor experiencia de usuario.

---

## 📚 Recursos Consultados

Lista de recursos que consultaste durante el desarrollo:

- [Documentación de Zod](https://zod.dev/)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [Swagger/OpenAPI Specification](https://swagger.io/specification/)
- [JWT Best Practices](https://jwt.io/introduction)

---

## 🤔 Reflexión Final

### ¿Qué salió bien?

1. **Arquitectura modular y escalable**: La separación por dominios (auth, users, projects, tasks) con patrón controller-service-routes-validation es limpia y mantenible. Cada módulo es independiente y fácil de testear.

2. **Type-safety completo**: La combinación de TypeScript + Zod garantiza seguridad de tipos en compile-time y runtime. Los DTOs auto-generados eliminan discrepancias entre validación y tipos.

3. **Documentación profesional**: Swagger completamente implementado con todos los endpoints, esquemas y ejemplos. Cualquier desarrollador puede consumir la API sin revisar el código.

4. **Implementación Docker completa**: Multi-stage builds optimizados, docker-compose orquestando los 3 servicios, persistencia de datos MongoDB. Deploy listo para producción.

5. **Features completas**: Todas las funcionalidades requeridas están implementadas y funcionando: auth, CRUD completo, permisos, colaboradores, filtros, paginación, estadísticas, notificaciones en tiempo real.

6. **UX considerada**: Vista tipo Kanban para tareas, filtros interactivos, gestión visual de colaboradores, dashboard con métricas útiles.

### ¿Qué mejorarías?

1. **Tests**: Implementaría desde el inicio con enfoque TDD. Mínimo tests de integración para endpoints críticos y tests unitarios de services.

2. **Error handling**: Middleware centralizado de errores, logger (Winston), clases de error personalizadas, mensajes más descriptivos al usuario.

3. **Validaciones adicionales**: Validar límites (ej: máximo 10 colaboradores por proyecto), sanitización más exhaustiva, rate limiting por usuario.

4. **UI/UX**: Sistema de notificaciones toast (react-hot-toast), loading skeletons en lugar de texto, modales en vez de alerts, confirmaciones antes de eliminar.

5. **Performance**: Implementar caching (Redis), índices explícitos en MongoDB, lazy loading de componentes React, optimistic updates.

6. **Seguridad**: Agregar helmet, rate limiting global, refresh tokens, CSRF protection, sanitización HTML en campos de texto.

### ¿Qué aprendiste?

1. **Zod es superior a otras librerías**: La inferencia de tipos automática y la sintaxis declarativa de Zod superan a Joi y express-validator para proyectos TypeScript.

2. **Socket.IO es más simple de lo esperado**: La abstracción de rooms y eventos hace que las notificaciones en tiempo real sean triviales de implementar.

3. **Docker multi-stage ahorra tiempo**: Una vez configurado, el desarrollo y deployment son idénticos en cualquier máquina. Vale la pena la inversión inicial.

4. **Arquitectura > Features**: Con tiempo limitado, una arquitectura sólida permite agregar features rápidamente. Si empiezas con código desordenado, cada feature es más lenta.

5. **Documentación es tan importante como código**: Swagger, README completo demuestran profesionalismo y facilitan evaluación/colaboración.

---

**Fecha de última actualización**: 24/11/2025
