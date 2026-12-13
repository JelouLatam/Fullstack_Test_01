# Frontend - React + TypeScript

SPA con **React 18, TypeScript, Vite, Tailwind CSS v4 y React Router v6**.
Las instrucciones para ejecutar todo el proyecto están en el [README principal](../README.md).

## Estructura

```
src/
├── api/           # Cliente axios (con interceptores) y funciones por recurso
├── context/       # AuthContext: sesión del usuario
├── components/    # Modal, formularios, paneles, rutas protegidas, UI compartida
├── pages/         # Login, registro, proyectos (dashboard) y detalle del proyecto
├── lib/           # Manejo de errores y almacenamiento del token
├── __tests__/     # Tests con Vitest + Testing Library
├── types.ts       # Tipos compartidos con la API
└── App.tsx        # Definición de rutas
```

## Scripts

| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Servidor de desarrollo en http://localhost:5173 |
| `npm run build` | Verifica tipos y genera `dist/` |
| `npm run typecheck` | Solo verificación de tipos |
| `npm test` | Tests (Vitest) |

## Variables de entorno

`VITE_API_URL`: dirección de la API vista desde el navegador (por defecto `http://localhost:3000/api`).
Vite la incorpora al compilar, por eso en Docker se pasa como `build arg`.
