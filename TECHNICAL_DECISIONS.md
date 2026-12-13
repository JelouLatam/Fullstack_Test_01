# Decisiones Técnicas
## Danna Stefania Urdánigo Ochoa

---

## 📋 Información General

- **Nombre del Candidato**: Danna Stefania Urdánigo Ochoa
- **Fecha de Inicio**: 12/12/2026
- **Fecha de Entrega**: 13/12/2026
- **Tiempo Dedicado**: 10 horas
- **Uso de IA**: sí, ver la sección [Uso de IA](#-uso-de-ia)

---

## 🛠️ Stack Tecnológico Elegido

### Backend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| Node.js | 22 (mín. 18) | Es la LTS actual. El código no usa nada exclusivo de la 22, así que funciona desde la 18 que pide la prueba. |
| Express | 4.x | Es el framework que pide la prueba y el más documentado. Elegí la 4 (estable) porque los middlewares que uso (rate limit, swagger-ui) están probados con ella. |
| TypeScript | 5.9 | Tipado estricto. Fijé la 5.9 porque TypeScript 7 todavía no es compatible con `ts-jest`. |
| Base de Datos | MySQL 8 | Los datos son relacionales (usuarios, proyectos, tareas) y necesito integridad referencial. Detalle en la sección de base de datos. |
| ORM | Sequelize 6 | Maneja relaciones, transacciones y `ON DELETE` sin escribir todo el SQL a mano. |
| Validación | Zod 4 | Un mismo esquema valida y tipa los datos. También lo uso para validar las variables de entorno. |
| Autenticación | JWT + bcryptjs | JWT sin estado, no necesito tabla de sesiones. bcryptjs es JavaScript puro y no necesita compilar nada nativo, lo que evita fallos de instalación en Windows. |
| Documentación | OpenAPI + Swagger UI | Escrita como código TypeScript, disponible en `/api/docs`. |
| Testing | Jest + ts-jest + Supertest | Supertest prueba la API real (rutas, middlewares y base de datos) sin abrir un puerto. |

### Frontend

| Tecnología | Versión | Razón de Elección |
|------------|---------|-------------------|
| React | 18.3 | Lo requiere la prueba. |
| Build Tool | Vite 8 | Arranca rápido y compila rápido; Create React App está deprecado. |
| Estado Global | Context API (solo la sesión) | El único estado realmente global es el usuario autenticado. Los datos de proyectos y tareas viven en cada página porque no se comparten entre pantallas; Redux sería complejidad sin beneficio. |
| Estilos | Tailwind CSS v4 | Estilos junto al markup y un diseño propio y consistente, sin cargar una librería de componentes. |
| Formularios | react-hook-form + Zod | Menos re-renderizados y validación con el mismo lenguaje de esquemas que el backend. |

También uso axios (los interceptores adjuntan el token y manejan el 401 en un solo lugar), React Router v6 y Vitest con Testing Library.

---

## 🏗️ Arquitectura

### Estructura del Backend

```
backend/
├── src/
│   ├── config/        # variables de entorno validadas y conexión a la BD
│   ├── models/        # User, Project, ProjectMember, Task y sus relaciones
│   ├── schemas/       # esquemas Zod (body y query)
│   ├── middlewares/   # authenticate, validate, rateLimit, errorHandler
│   ├── routes/        # qué URL llama a qué controlador
│   ├── controllers/   # traducen HTTP a llamadas a servicios
│   ├── services/      # lógica de negocio y permisos
│   ├── docs/          # especificación OpenAPI
│   ├── app.ts         # arma Express (sin abrir puerto)
│   └── server.ts      # conecta a la BD y escucha
└── tests/
```

**Razón de esta estructura:**
Usé una arquitectura en capas (`routes → controllers → services → models`) para que cada capa tenga una sola responsabilidad: el controlador no sabe de SQL y el servicio no sabe de `req`/`res`. Así la lógica de negocio es fácil de leer y de probar. Separé `app.ts` de `server.ts` para poder importar la app en los tests sin abrir un puerto.

Los permisos están **centralizados** en `services/permissions.ts`. Todos los servicios de proyectos y tareas pasan por ahí, así ningún endpoint puede olvidarse de comprobar si el usuario es miembro o dueño.

### Estructura del Frontend

```
frontend/
├── src/
│   ├── api/          # axios con interceptores y una función por endpoint
│   ├── context/      # AuthContext (sesión)
│   ├── components/   # Layout con barra lateral, modales, dashboard, tabla, tablero, cronograma, detalle
│   ├── pages/        # login/registro, inicio (dashboard), detalle de proyecto
│   ├── lib/          # manejo de errores y almacenamiento del token
│   └── types.ts      # tipos de la API
```

**Razón de esta estructura:**
Separar `api/` de los componentes deja las llamadas HTTP en un solo lugar: si cambia una URL se toca un archivo. Lo que se reutiliza va en `components/` y las pantallas completas en `pages/`.

---

## 🗄️ Diseño de Base de Datos

### Elección: MySQL

**Razones:**
- Los datos son claramente relacionales: un usuario participa en varios proyectos, un proyecto tiene varias tareas y cada tarea tiene un responsable.
- Las claves foráneas con `ON DELETE` garantizan integridad sin código extra.
- Las estadísticas (agrupar por estado o prioridad, contar vencidas) son consultas naturales en SQL.
- Con MongoDB habría tenido que decidir entre embeber o referenciar y validar la integridad a mano.

### Schema/Modelos

| Tabla | Campos principales |
|-------|--------------------|
| `users` | id, name, email (único), password_hash |
| `projects` | id, name, description, owner_id |
| `project_members` | project_id + user_id (clave primaria compuesta) |
| `tasks` | id, project_id, title, description, status, priority, assignee_id, created_by, due_date |

**Decisiones importantes:**
- **Normalización**: está en tercera forma normal. La relación muchos a muchos entre usuarios y proyectos se resuelve con `project_members`. El dueño también es miembro (se inserta en una transacción junto con el proyecto), así "quién puede ver este proyecto" se responde con una sola consulta.
- **Índices**: `users.email` es único y la clave compuesta de `project_members` cubre la búsqueda por proyecto y usuario. MySQL crea índices en las claves foráneas (`project_id`, `assignee_id`, `created_by`), que sirven para los filtros de tareas.
- **Relaciones**: al borrar un proyecto se borran sus tareas y miembros (`CASCADE`). Si desaparece el responsable de una tarea, queda sin asignar (`SET NULL`). Estado y prioridad son `ENUM`, así la base rechaza valores inválidos aunque falle la validación.
- **Sincronización**: uso `sequelize.sync()` en lugar de migraciones (ver trade-offs).

---

## 🔐 Seguridad

### Implementaciones de Seguridad

- [x] **Hash de contraseñas**: `bcryptjs` con 10 rondas. Es lento a propósito, lo que dificulta la fuerza bruta, y ya incluye sal. Nunca se devuelve el hash.
- [x] **JWT**: firmado con HS256 y expiración configurable (7 días por defecto). Al verificar se fija el algoritmo permitido y el middleware comprueba que el usuario aún exista, así el token de una cuenta eliminada deja de servir.
- [x] **Validación de inputs**: todo `body` y `query` pasa por Zod. El orden usa una lista blanca de columnas y la paginación tiene un tope de 50, así no se pueden pedir páginas gigantes ni ordenar por columnas internas.
- [x] **CORS**: lista explícita de orígenes (`CORS_ORIGIN`), no `*`.
- [x] **Headers de seguridad**: `helmet`. La política de contenido se relaja solo en `/api/docs`, porque Swagger UI necesita scripts en línea.
- [x] **Rate limiting**: límite general (300 por 15 minutos) y uno más estricto para login y registro (20 por 15 minutos) contra fuerza bruta.

### Consideraciones Adicionales

- El login da el mismo mensaje si falla el email o la contraseña, para no revelar qué usuarios existen. Quien no es miembro de un proyecto recibe 404 (no 403), para no confirmar que el proyecto existe.
- Sequelize parametriza las consultas. En la búsqueda con `LIKE` escapo los comodines `%` y `_` para que se busquen como texto.
- Toda tarea se busca por `id` **y** `projectId`, así no se puede tocar una tarea de otro proyecto cambiando la URL. El responsable debe ser miembro del proyecto.
- En producción el servidor no arranca si se dejó el `JWT_SECRET` de ejemplo. El backend corre en Docker como usuario no-root.
- `npm audit` avisa de `uuid` (dependencia de Sequelize 6). El único arreglo propuesto rompería la aplicación y el código afectado no se usa, así que lo dejo documentado.
- Limitación consciente: el token se guarda en `localStorage` (ver trade-offs).

---

## 🎨 Decisiones de UI/UX

### Framework/Librería de UI

**Elegí**: TailwindCSS v4, sin librería de componentes.

**Razón**: la interfaz necesita pocas piezas (tarjetas, modales, formularios, etiquetas). Con utilidades de Tailwind logro un diseño propio y consistente sin el peso de MUI o Ant Design. La paleta ("Atardecer") la definí con `@theme`, así cambiar los colores de toda la app es editar un solo archivo.

### Patrones de Diseño

- **Responsive Design**: pensado primero para móvil. Las rejillas pasan de 1 a varias columnas con los puntos de corte de Tailwind, y en móvil la barra lateral se reemplaza por una barra superior.
- **Loading States**: spinner con `role="status"` mientras cargan los datos y mientras se valida la sesión, para que no parpadee la pantalla de login.
- **Error Handling**: toda petición fallida muestra el mensaje del servidor (o "no se pudo conectar") con un botón **Reintentar**. Los errores de formulario salen junto al campo.
- **Feedback Visual**: modales para crear y editar, confirmación antes de eliminar, etiquetas de color para estado y prioridad, tareas vencidas en rojo y tareas completadas tachadas.

### Decisiones de UX

- **Tres vistas de las tareas**: Lista (tabla agrupada por estado), Tablero (una columna por estado) y Cronograma (próximas 2 semanas). Comparten filtros y API, y al hacer clic en una tarea se abre un panel de detalle a la derecha.
- **Dashboard de inicio** con avance global, tareas por estado (dona hecha con CSS, sin librería de gráficos), tareas por prioridad y resumen de la semana.
- **Filtros, orden y búsqueda** juntos arriba de la lista. La búsqueda espera 350 ms después de la última tecla (*debounce*) y cancela la petición anterior con `AbortController`, para que una respuesta lenta no pise a una nueva.
- **Redirección inteligente**: si alguien sin sesión abre `/projects/3`, al iniciar sesión vuelve a esa página. Si el servidor responde 401, la sesión se cierra sola.
- **Estados vacíos** con instrucciones, y un mensaje distinto cuando "no hay tareas" que cuando "los filtros no coinciden".

---

## 🧪 Testing

### Estrategia de Testing

**Backend (43 tests):**
- Pruebas de integración con Supertest sobre la API completa (rutas, validación, autenticación, permisos y base de datos).
- Probé primero lo que más importa y más puede fallar: la **autorización** (los ajenos reciben 404, los miembros no hacen acciones de dueño, no se asigna a quien no es miembro), la **seguridad de la autenticación**, las **validaciones** y la lógica de filtros, orden, paginación y estadísticas, con casos borde.
- Herramientas: Jest, ts-jest y Supertest, con SQLite en memoria (ver trade-offs).

**Frontend (14 tests):**
- Flujo de autenticación: la ruta protegida redirige, validación del formulario, login correcto e incorrecto, y restauración de sesión.
- Cliente de API: el token se adjunta y un 401 cierra la sesión (pero un 401 del propio login no).
- Herramientas: Vitest, Testing Library y user-event.

Además hice un recorrido completo en el navegador (registro, proyectos, tareas, filtros, colaboradores, permisos con un segundo usuario y vista móvil).

### Cobertura

- **Backend**: ~97 % de líneas (`npm run test:coverage`).
- **Frontend**: no la medí; los tests cubren lo más crítico (autenticación y cliente de API).

Dado el tiempo, prioricé el backend, donde están los permisos y las reglas de negocio. Las pantallas de proyectos y tareas del frontend las probé a mano y no tienen tests automáticos todavía.

---

## 🐳 Docker

### Implementación

- [x] Dockerfile backend
- [x] Dockerfile frontend
- [x] docker-compose.yml (MySQL + backend + frontend)

**Decisiones:**
- Usé **Alpine** como base: imágenes pequeñas y menos superficie de ataque.
- Usé **multi-stage builds**: una etapa compila (TypeScript o Vite) y la final solo lleva lo necesario. El backend queda sin dependencias de desarrollo y el frontend son archivos estáticos servidos por nginx.
- El backend espera a que MySQL esté `healthy` antes de arrancar, hay `HEALTHCHECK` en los contenedores y el backend corre como usuario no-root.
- `.dockerignore` evita copiar `node_modules`, `.env` y los tests a la imagen.
- `VITE_API_URL` se pasa como argumento de build porque Vite la incorpora al compilar. Apunta a `localhost` porque quien llama a la API es el navegador, no el contenedor.

Lo probé en mi equipo con Windows y funciona (ver el desafío 4).

---

## ⚡ Optimizaciones

### Backend

- **Sin consultas N+1** en el listado de proyectos: miembros y conteo de tareas se obtienen con 2 consultas para toda la página, no 2 por proyecto.
- **Paginación con tope** en proyectos y tareas, y orden con desempate por `id` para que las páginas sean estables.
- Las estadísticas se calculan en una sola lectura de las tareas, y `express.json` tiene límite de tamaño.

### Frontend

- *Debounce* en la búsqueda y cancelación de peticiones obsoletas con `AbortController`.
- Dona y barras hechas con CSS, sin librería de gráficos: el bundle queda en ~121 kB comprimido.
- Los archivos estáticos se sirven con caché de larga duración desde nginx.

---

## 🚧 Desafíos y Soluciones

### Desafío 1: TypeScript 7 rompía los tests

**Problema:**
Al instalar las dependencias se descargó TypeScript 7, que `ts-jest` aún no soporta.

**Solución:**
Fijé TypeScript en la versión 5.9.

**Aprendizaje:**
Las dependencias "latest" pueden romper otras herramientas; conviene fijar versiones y probarlas antes de actualizar.

### Desafío 2: La búsqueda con `LIKE` se comportaba distinto en SQLite y en MySQL

**Problema:**
Para que `%` y `_` se busquen como texto, los escapé con `\`. Funciona en MySQL, pero SQLite (que usan los tests) no lo toma como escape y el test fallaba.

**Solución:**
Usé `ESCAPE '!'` de forma explícita, que funciona igual en ambos motores, y `sequelize.escape` para el valor.

**Aprendizaje:**
Si los tests usan otro motor que producción, algunas diferencias quedan ocultas; hay que revisar las consultas escritas a mano contra el motor real.

### Desafío 3: CORS bloqueaba `127.0.0.1`

**Problema:**
Al abrir el frontend en `http://127.0.0.1:5173` el navegador daba "Network Error", porque para CORS `localhost` y `127.0.0.1` son orígenes distintos.

**Solución:**
`CORS_ORIGIN` acepta varios orígenes separados por coma, y agregué tests que comprueban que se permite el frontend y que no se refleja un origen desconocido.

**Aprendizaje:**
CORS compara el origen completo: protocolo, host y puerto.

### Desafío 4: Docker en Windows (puerto ocupado y autenticación de MySQL 8)

**Problema:**
Al probar `docker compose up` el puerto 3306 ya lo usaba un MySQL local. Después el backend se reiniciaba en bucle con el error `caching_sha2_password`: MySQL 8 usa ese plugin por defecto y `mysql2` sin TLS no puede completar el intercambio de claves.

**Solución:**
Publiqué MySQL en el puerto 3307 del equipo (entre contenedores sigue siendo el 3306) y configuré la base con `--default-authentication-plugin=mysql_native_password`. Si ya existía el volumen hay que recrearlo con `docker compose down -v`.

**Aprendizaje:**
Mis pruebas previas usaban MariaDB, que no mostraba el error. Probar con el mismo motor que producción (MySQL 8) lo habría detectado antes.

---

## 🎯 Trade-offs

### Trade-off 1: Tests con SQLite en memoria

**Opciones consideradas:**
- Opción A: probar contra MySQL real (con Docker o un servicio de CI).
- Opción B: SQLite en memoria.

**Elegí**: B.

**Razón:**
Los tests corren en segundos, sin Docker ni configuración, y cualquiera puede ejecutar `npm test` al clonar. Sacrifico algo de fidelidad (como la diferencia del `LIKE`), que mitigué escribiendo el SQL de forma portable.

### Trade-off 2: `sequelize.sync()` en vez de migraciones

**Opciones consideradas:**
- Opción A: migraciones versionadas con `sequelize-cli`.
- Opción B: `sync()` al arrancar.

**Elegí**: B.

**Razón:**
Para una prueba con un esquema inicial, quien evalúa puede ejecutar el proyecto con un solo comando. Sacrifico el historial controlado del esquema, y `sync()` no modifica tablas que ya existen. En un proyecto real usaría migraciones.

### Trade-off 3: Token JWT en `localStorage`

**Opciones consideradas:**
- Opción A: `localStorage`.
- Opción B: cookie `httpOnly` con protección CSRF.

**Elegí**: A.

**Razón:**
Es simple y funciona con el frontend y la API en orígenes distintos. El riesgo es que un ataque XSS podría leer el token; lo mitigo con React (que escapa el contenido), sin `dangerouslySetInnerHTML` y con `helmet`. La cookie `httpOnly` es más segura pero exige configurar CSRF y cookies entre dominios.

### Trade-off 4: Tablero sin arrastrar y soltar, y cronograma sin fecha de inicio

**Elegí**: en el tablero el estado se cambia con un selector, y en el cronograma cada barra va de hoy a la fecha límite.

**Razón:**
Arrastrar y soltar requiere una librería o bastante código para ser accesible y funcionar bien en móvil; el selector es igual de rápido y funciona con teclado. Y las tareas no tienen fecha de inicio, así que un Gantt real habría exigido cambiar el modelo de datos. Sacrifico algo de lo visual.

---

## 🔮 Mejoras Futuras

Si tuviera más tiempo, implementaría:

1. **Migraciones de base de datos**
   - Descripción: reemplazar `sync()` por migraciones versionadas.
   - Beneficio: cambios de esquema controlados y reversibles.
   - Tiempo estimado: 2 h

2. **Tests del frontend para proyectos y tareas, y pruebas E2E en CI**
   - Descripción: pruebas de las pantallas principales y de un recorrido completo con Playwright.
   - Beneficio: protege los flujos principales de regresiones.
   - Tiempo estimado: 4 h

3. **Arrastrar y soltar en el tablero y fecha de inicio en las tareas**
   - Descripción: mover tareas entre columnas con el gesto natural y un cronograma con barras reales.
   - Beneficio: mejor experiencia visual para gestionar el trabajo.
   - Tiempo estimado: 6 h

4. **Roles de miembro, invitaciones por email y comentarios**
   - Descripción: permisos más finos y colaboración dentro de las tareas.
   - Beneficio: colaboración más completa.
   - Tiempo estimado: 8 h

---

## 📚 Recursos Consultados

- Documentación oficial de Express, Sequelize 6, Zod, React Router v6, Tailwind CSS v4 y Vite.
- Especificación OpenAPI 3.0.
- Documentación de `express-rate-limit`, `helmet` y `jsonwebtoken`.
- Guía de CORS de MDN y las OWASP Cheat Sheets (autenticación y manejo de contraseñas).

---

## 🤝 Uso de IA

Usé Claude (asistente de IA de Anthropic) como apoyo durante la prueba: para planificar por etapas, generar gran parte del código base y de los tests, y redactar borradores de la documentación. Yo decidí el alcance (MySQL, los extras que quería y no hacer despliegue), ejecuté el proyecto con Docker en mi equipo, probé la app con dos usuarios para comprobar los permisos y probé la API desde Swagger. Después de entregar estoy estudiando el código capa por capa para poder explicar cada decisión.

---

## 🤔 Reflexión Final

### ¿Qué salió bien?

La separación en capas y los permisos centralizados: cada regla de negocio está en un solo lugar y tiene su test. También el cuidado con la seguridad y los casos borde (respuestas que no revelan información, orden con lista blanca, paginación con tope).

### ¿Qué mejorarías?

Agregaría tests automáticos de las pantallas de proyectos y tareas, usaría migraciones y probaría contra MySQL real en el CI, porque hoy los tests usan SQLite.

### ¿Qué aprendiste?

Aprendí a organizar una API en capas y por qué conviene centralizar los permisos en un solo lugar. También entendí cómo funciona la autenticación con JWT y el hash de contraseñas, y por qué una API no debe revelar si un proyecto o un usuario existe. Con Docker aprendí a levantar todo el entorno con un solo comando y a resolver problemas reales, como un puerto ocupado y un error de autenticación de MySQL 8. Y vi que conviene probar con el mismo motor de base de datos que se usará en producción.

---

## 📸 Capturas de Pantalla

### Login
![Login](./screenshots/login.png)

### Dashboard (inicio con la lista de proyectos)
![Dashboard](./screenshots/dashboard.png)

### Detalle de Tareas (lista)
![Tasks](./screenshots/tasks.png)

### Tablero
![Tablero](./screenshots/board.png)

### Cronograma
![Cronograma](./screenshots/timeline.png)

---

**Fecha de última actualización**: 13/12/2026
