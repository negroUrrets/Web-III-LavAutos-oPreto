# Tasks

## 1. Fuente del informe

- [x] 1.1 Inventariar las carpetas y archivos reales de `src/backend` y `src/frontend` (incluidos `server.js`, `app.js`, `routes/index.js`, `main.jsx`, `App.jsx`, `vite.config.js`, `services`, `models`, `tests` y `scripts`) y redactar `src/documentacion/informe_estructura_fuente.html` con portada, mapa general, tablas por carpeta, árboles, orden de arranque de backend/frontend, flujo de una petición y ejemplos de login/clientes/lavado; verificar que todas las rutas y comandos mencionados existan y que no se incluyan secretos

## 2. PDF

- [x] 2.1 Generar `src/documentacion/Informe_Estructura_Backend_Frontend.pdf` desde el HTML con Microsoft Edge en modo headless (`--print-to-pdf`, `--print-to-pdf-no-header`), usando A4 y saltos de página; verificar que el archivo exista, que el texto sea seleccionable y que las secciones estén completas
- [x] 2.2 Revisar el PDF (paginado, tablas, árboles y ejemplos), corregir el HTML si alguna sección queda cortada o desactualizada, regenerar el PDF y confirmar que se abre y que no contiene credenciales ni datos reales

## 3. Verificación

- [x] 3.1 Ejecutar `openspec validate add-project-structure-report --strict` y registrar el resultado

## Workflow follow-up

- Archivar el cambio después de la revisión del documento.
