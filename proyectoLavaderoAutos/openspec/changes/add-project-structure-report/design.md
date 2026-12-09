# Design

## Context

Ver `proposal.md` - Why. El sistema tiene un backend Express/Sequelize con carpetas por
responsabilidad y un frontend React/Vite organizado por páginas, componentes y servicios. La
documentación de entrega explica requisitos y resultados, pero no el recorrido del código. El
informe debe ser un documento de lectura técnica, no una nueva especificación.

## Goals / Non-Goals

**Goals:**

- Explicar la función de cada carpeta y archivo principal del backend y del frontend.
- Explicar el orden de carga y ejecución al iniciar backend y frontend.
- Mostrar el flujo de una petición y ejemplos de recorridos reales.
- Entregar un PDF legible, con texto seleccionable y fuente editable.

**Non-Goals:**

- Cambiar código, carpetas, endpoints, esquema o pruebas.
- Reemplazar el informe de entrega final.
- Inventar carpetas que no existen (por ejemplo `layouts/` o `hooks/` si no están en `src`).

## Decisions

### 1. Fuente HTML autocontenida

Se crea `src/documentacion/informe_estructura_fuente.html` con CSS embebido, sin recursos
externos. Usa árboles en `<pre>`, tablas y diagramas de flujo en HTML para que el PDF sea
legible y el texto seleccionable. El PDF se genera desde ese archivo.

### 2. Contenido del informe

1. **Portada y objetivo**: a quién está dirigido y cómo leerlo.
2. **Mapa general**: navegador → frontend React → proxy Vite → API Express → Sequelize → SQL
   Server; separación de responsabilidades.
3. **Backend**:
   - archivos raíz: `server.js` (arranque), `app.js` (aplicación Express), `package.json`,
     `.env.example`, `eslint.config.js`, `jest.config.js`;
   - `config/`: lectura de variables y conexión Sequelize;
   - `routes/`: routers por recurso y `requireAuth`;
   - `controllers/`: adaptación HTTP y respuestas JSON;
   - `services/`: reglas de negocio y transacciones;
   - `models/`: definiciones Sequelize y asociaciones;
   - `middlewares/`: sesión, 404 y error centralizado;
   - `utils/`: errores, validadores, normalizadores, hashing y `asyncHandler`;
   - `scripts/`: seed, base de prueba y datos demo;
   - `tests/`: suites Jest/Supertest.
4. **Frontend**:
   - `index.html` y `main.jsx`: punto de entrada y montaje;
   - `App.jsx`: `BrowserRouter`, rutas y páginas;
   - `index.css` y Tailwind;
   - `pages/`: pantallas completas;
   - `components/`: piezas reutilizables (popups, headers, cards, `LavadoInfoPopup`);
   - `services/`: `fetch` a `/api` con `credentials: include`;
   - `utils/`: validadores y formato de fecha;
   - `assets/`: imágenes binarias importadas por las páginas;
   - `test/`: setup de Vitest/Testing Library;
   - `scripts/`: captura de screenshots;
   - `vite.config.js`: proxy `/api` a `http://localhost:3000` y configuración de tests;
   - `dist/`: salida de build (no es código fuente).
5. **Orden de ejecución**:
   - Backend: `npm start` → `node server.js` → `require('./app')` carga `config`, `session`,
     `routes` (y con ellos controllers, services, models y asociaciones) → `config/database`
     crea Sequelize → `sequelize.authenticate()` → `ensureDefaultAdmin()` → `app.listen()`.
     Una petición recorre `express.json` → `session` → `/api` → `requireAuth` (excepto auth) →
     controller → service → model → SQL Server → respuesta/`errorHandler`.
   - Frontend: Vite sirve `index.html` → `main.jsx` importa `App.jsx` e `index.css` → React
     monta `App` → `BrowserRouter` elige la ruta → página; los `useEffect` llaman a `services`,
     que usan `fetch('/api/...')` → proxy Vite → backend; el estado actualiza la UI.
   - Desarrollo (`npm run dev`), build (`npm run build`/`preview`), pruebas de backend (Jest +
     Supertest, sin `app.listen`) y frontend (Vitest + jsdom).
6. **Ejemplos de recorrido**: login y sesión; búsqueda/alta de cliente y vehículo; alta de
   lavado con utilerías y consulta `+info`; explicando qué archivo interviene en cada paso.
7. **Resumen y glosario** breve de responsabilidades.

### 3. Generación del PDF

Se usa Microsoft Edge instalado en el equipo:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" `
  --headless --disable-gpu --print-to-pdf="src\documentacion\Informe_Estructura_Backend_Frontend.pdf" `
  --print-to-pdf-no-header "file:///C:/.../src/documentacion/informe_estructura_fuente.html"
```

El CSS define `@page { size: A4; margin: 1.6cm; }`, tipografía 10.5-11 pt, tablas con bordes y
saltos de página antes de las secciones principales. Se verifica el PDF (existencia, tamaño,
texto seleccionable y cantidad de páginas) y se revisa que no incluya secretos.

### 4. Archivos entregables

- `src/documentacion/Informe_Estructura_Backend_Frontend.pdf`.
- `src/documentacion/informe_estructura_fuente.html` (fuente editable para regenerar).

## Risks / Trade-offs

- El paginado de Edge puede cortar una tabla → usar `break-inside: avoid` en tablas y saltos
  controlados; revisar el PDF final.
- La estructura puede cambiar con el tiempo → el informe describe el estado actual y queda la
  fuente HTML para actualizarlo.
- El contenido debe ser preciso → se apoya en los archivos reales y no en nombres supuestos.

## Migration Plan

Sin migraciones. Se crean dos archivos de documentación; no se modifica código ni base de
datos. Para regenerar el PDF se vuelve a ejecutar Edge sobre el HTML.

## Open Questions

Ninguna. Si el usuario prefiere otro nombre de archivo o incluir capturas, se ajusta en la
revisión del documento.
