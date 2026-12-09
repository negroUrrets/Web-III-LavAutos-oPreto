# Proposal

## Why

La cátedra pide ubicar explícitamente en qué carpetas y archivos están implementados seis
requisitos de frontend. La implementación ya existe, principalmente en el módulo de Pagos
incorporado por `refactor-frontend-checklist`, pero no hay un documento único de trazabilidad
que permita revisar, defender y verificar cada requisito sin recorrer todo el repositorio.

Este cambio produce esa trazabilidad documental. No modifica el comportamiento de la
aplicación, no cambia código y no requiere cambios de base de datos.

## What Changes

- Agregar `src/documentacion/Checklist_Catedra_Ubicaciones.md` con una matriz que, para cada
  requisito de la cátedra, indique:
  - carpeta(s) y archivo(s) concretos;
  - símbolo, componente, hook o configuración relevante;
  - evidencia observable y, cuando aporte claridad, referencia de línea;
  - prueba existente que respalda el requisito, si corresponde.
- Cubrir los seis requisitos solicitados:
  1. Componentes y estado: cinco componentes con props, lista con `map`/`key` y `useState` sin
     mutar arreglos.
  2. Rutas: layout con menú y `Outlet`, ruta paramétrica y ruta comodín 404.
  3. Formulario controlado con validación y mensajes de error.
  4. Estado global con contexto y `useReducer`, con valores derivados.
  5. Consumo de API con `json-server`, estados de carga/error y CRUD completo.
  6. `styled-components` con variante por props, tema claro/oscuro y animación.
- Incluir una sección de alcance que aclare que la evidencia principal está en el frontend de
  Pagos y que el Dashboard solo incorpora el estado/acción de cobro.
- No modificar código, dependencias, API, esquema ni pruebas.

## Capabilities

### New Capabilities

Ninguna. El cambio es exclusivamente documental y no altera comportamiento observable; se usa
`skip_specs: true`.

### Modified Capabilities

Ninguna.

## Impact

- Documentación: nuevo archivo Markdown dentro de `src/documentacion/`.
- Código de aplicación: sin cambios.
- Backend, API, base de datos y dependencias: sin cambios.
- Referencia funcional: la evidencia se apoya en la implementación de
  `refactor-frontend-checklist`, ya aplicada.

## Risks and Open Decisions

- Las referencias de línea pueden quedar desactualizadas si el código cambia; el documento debe
  priorizar rutas y símbolos y usar líneas como referencia complementaria.
- El documento debe distinguir la implementación real de Pagos del demo aislado con
  `json-server`; no debe presentar el demo como persistencia del lavadero.
- No se incluye una captura de pantalla ni un PDF: el pedido es la ubicación en carpetas y
  archivos. Si se requiere otro formato, debe tratarse como un cambio posterior.
