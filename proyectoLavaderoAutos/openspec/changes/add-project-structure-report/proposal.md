# Proposal

## Why

El proyecto no tiene un documento dedicado que explique qué función cumple cada carpeta del
backend y del frontend, ni en qué orden se cargan y ejecutan los archivos cuando se inicia el
sistema. La documentación existente está orientada a la entrega final y a los requisitos, no a
la lectura del código y su flujo de arranque. Esto dificulta entender la arquitectura y ubicar
responsabilidades.

## What Changes

- Agregar un informe en PDF, guardado dentro de `src/documentacion/`, que explique:
  - el mapa general del sistema y cómo se comunican frontend y backend;
  - la función de cada carpeta y archivo principal del backend (`config`, `routes`,
    `controllers`, `services`, `models`, `middlewares`, `utils`, `scripts`, `tests` y archivos
    raíz);
  - la función de cada carpeta y archivo principal del frontend (`pages`, `components`,
    `services`, `utils`, `assets`, `test`, `scripts` y archivos raíz de Vite/React);
  - el orden de carga y ejecución al iniciar el backend y el frontend, incluyendo el orden de
    `require`/`import` y el flujo de una petición HTTP;
  - ejemplos de recorrido: login, listado/alta de clientes y alta de un lavado con utilerías;
  - comandos de desarrollo, pruebas y build, y aclaraciones sobre carpetas que no existen
    (por ejemplo `layouts/` o `hooks/`), para no inventar estructura.
- Mantener una fuente HTML editable junto al PDF para poder regenerarlo o corregirlo.
- Sin cambios de código, esquema, API ni pantallas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. Es un cambio exclusivamente de documentación; se declara `skip_specs: true` en
`.openspec.yaml`.

## Impact

- Documentación: nuevo PDF `src/documentacion/Informe_Estructura_Backend_Frontend.pdf` y su
  fuente `src/documentacion/informe_estructura_fuente.html`.
- Sin impacto en backend, frontend, base de datos ni pruebas del sistema.
- El PDF se genera con Microsoft Edge en modo headless a partir del HTML; no agrega
  dependencias al proyecto.

## Risks and Open Decisions

- El contenido debe reflejar el código actual, no una estructura ideal → se inventariarán las
  carpetas y archivos reales antes de redactar.
- La impresión desde Edge puede variar el paginado → se usará A4, márgenes y saltos de página
  controlados; se verificará el PDF generado.
- No se incluirán credenciales ni datos reales; solo rutas, responsabilidades y flujos.
- Se conserva el nombre de archivo genérico; el usuario puede renombrarlo si lo necesita.
