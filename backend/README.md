# Backend - API REST

API en **Node.js + Express + TypeScript** con **MySQL** (Sequelize), autenticación JWT y documentación Swagger.
Las instrucciones para ejecutar todo el proyecto están en el [README principal](../README.md).

## Estructura

```
src/
├── config/        # env.ts (variables validadas con zod) y database.ts (Sequelize)
├── models/        # User, Project, ProjectMember, Task + relaciones (index.ts)
├── schemas/       # Validación de entrada con zod (body y query)
├── middlewares/   # authenticate, validate, rateLimit, errorHandler
├── routes/        # Definición de rutas (auth, projects/tasks, docs, health)
├── controllers/   # Traducen HTTP <-> servicios
├── services/      # Lógica de negocio y permisos (permissions.ts)
├── docs/          # Especificación OpenAPI
├── app.ts         # Arma Express (sin abrir puerto: facilita los tests)
├── server.ts      # Arranque: conecta a la BD y escucha
└── seed.ts        # Datos de ejemplo (npm run seed)
tests/             # Jest + Supertest con SQLite en memoria
```

## Scripts

| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Servidor con recarga automática |
| `npm run build` / `npm start` | Compila a `dist/` y ejecuta |
| `npm run typecheck` | Verifica tipos sin compilar |
| `npm test` / `npm run test:coverage` | Tests (con o sin cobertura) |
| `npm run seed` | Crea usuarios y tareas de ejemplo |

## Formato de errores

Todos los errores responden `{ "message": "...", "errors"?: [{ "field": "...", "message": "..." }] }`.

| Código | Cuándo |
|--------|--------|
| 400 | Datos inválidos |
| 401 | Sin token, token inválido o credenciales incorrectas |
| 403 | Eres miembro pero la acción es solo del dueño |
| 404 | No existe **o no eres miembro** (no se revela que existe) |
| 409 | Email duplicado / ya es miembro |
| 429 | Demasiadas peticiones |
