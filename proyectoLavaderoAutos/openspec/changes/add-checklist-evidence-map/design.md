# Design

## Context

Ver `proposal.md` - Why. La implementación de la checklist está concentrada en el frontend de
Pagos incorporado por `refactor-frontend-checklist`: `src/frontend/src/pages/CobrosPage.jsx`,
`src/frontend/src/pages/PagosDemoPage.jsx`, `src/frontend/src/pages/PagosDemoFormPage.jsx`,
`src/frontend/src/layouts/PagosLayout.jsx`, `src/frontend/src/context/SessionContext.jsx`,
`src/frontend/src/theme/PagosTheme.jsx`, `src/frontend/src/components/pagos/`,
`src/frontend/src/services/` y la configuración de Vite/json-server. El Dashboard solo incorpora
el estado y la acción de cobro.

El cambio no modifica esos archivos. El documento de salida será
`src/documentacion/Checklist_Catedra_Ubicaciones.md`.

## Goals / Non-Goals

**Goals:**

- Entregar una matriz única, verificable y legible de los seis requisitos de la cátedra.
- Identificar carpetas, archivos, símbolos y pruebas relevantes para cada requisito.
- Distinguir la evidencia del frontend de Pagos real de la evidencia del demo con `json-server`.
- Mantener las referencias actuales del repositorio, con rutas relativas y líneas como apoyo.

**Non-Goals:**

- Cambiar código, dependencias, API, esquema o pruebas.
- Crear una nueva funcionalidad o refactorizar la existente.
- Convertir el documento en un informe PDF o agregar capturas de pantalla.
- Presentar el demo de `json-server` como persistencia del dominio del lavadero.

## Decisions

### 1. Un único documento Markdown de trazabilidad

Se elige `src/documentacion/Checklist_Catedra_Ubicaciones.md` porque el pedido es una
especificación de ubicación, no una pantalla ni un cambio funcional. Markdown permite tablas
legibles, rutas relativas y referencias de línea sin agregar dependencias.

La primera sección será un resumen por requisito; luego habrá una tabla por requisito con:
`Requisito`, `Carpeta`, `Archivo/símbolo`, `Evidencia` y `Prueba`. Se usarán rutas relativas a
la raíz del repositorio.

### 2. Evidencia primaria y evidencia de soporte

La evidencia primaria será el archivo que implementa directamente el requisito. La evidencia de
soporte serán pruebas, configuración o componentes reutilizados. Cuando un requisito se cumple
en más de un lugar, se indicará el archivo principal y los complementarios.

### 3. Ubicaciones que debe documentar

| Requisito | Carpetas / archivos principales | Evidencia |
| --- | --- | --- |
| Componentes con props | `src/frontend/src/components/pagos/` | `CobroField.jsx` (props `label`, `value`, `children`), `FormaPagoSelect.jsx` (props `formasPago`, `value`, `onChange`, `disabled`), `PagoStatus.jsx` (prop `pagado`), `StyledButton.jsx` (variante `$variant` y props nativas) y `ConfirmPopup.jsx` (props `title`, `message`, `onConfirm`, `onCancel`). |
| Lista con `map`/`key` | `src/frontend/src/pages/PagosDemoPage.jsx`, `src/frontend/src/components/pagos/FormaPagoSelect.jsx`, `src/frontend/src/pages/DashboardPage.jsx` | `PagosDemoPage.jsx` renderiza `registros.map` con `key={registro.id}`; `FormaPagoSelect` renderiza `formasPago.map` con `key={forma.codigoFormaPago}`; `DashboardPage` renderiza `lavados.map` con `key={lavado.codigoLavado}`. |
| `useState` sin mutar arreglos | `src/frontend/src/pages/CobrosPage.jsx`, `src/frontend/src/pages/PagosDemoPage.jsx`, `src/frontend/src/pages/PagosDemoFormPage.jsx` | `CobrosPage` usa `useState` para lavado, formas, forma, carga, error y confirmación; `PagosDemoPage` usa `setRegistros` con la respuesta de la API; `PagosDemoFormPage` usa estados controlados para concepto, importe y forma. No se mutan arreglos directamente. |
| Layout, menú y `Outlet` | `src/frontend/src/layouts/PagosLayout.jsx`, `src/frontend/src/components/pagos/PagosMenu.jsx`, `src/frontend/src/App.jsx` | `PagosLayout` envuelve las rutas de Pagos, renderiza `PagosMenu` y `<Outlet />`; `App.jsx` anida `/cobros/:codigoLavado` y `/pagos/demo`. |
| Ruta con parámetro | `src/frontend/src/App.jsx`, `src/frontend/src/pages/CobrosPage.jsx`, `src/frontend/src/pages/PagosDemoFormPage.jsx` | `/cobros/:codigoLavado` en `App.jsx`; `CobrosPage` lee `useParams`; `/pagos/demo/:id` usa `PagosDemoFormPage` y `useParams` para editar. |
| Ruta comodín 404 | `src/frontend/src/App.jsx`, `src/frontend/src/pages/NotFoundPage.jsx`, `src/frontend/src/App.test.jsx` | `<Route path="*" element={<NotFoundPage />} />`; `NotFoundPage` muestra 404 y enlace de volver; `App.test.jsx` prueba una ruta inexistente. |
| Formulario controlado y validación | `src/frontend/src/pages/CobrosPage.jsx`, `src/frontend/src/pages/PagosDemoFormPage.jsx`, `src/frontend/src/components/ConfirmPopup.jsx` | `CobrosPage` controla `forma`, valida que exista antes de confirmar y muestra `warning`; `PagosDemoFormPage` valida concepto, importe y forma y muestra `error`; `ConfirmPopup` confirma el cobro. |
| Contexto global con `useReducer` y derivados | `src/frontend/src/context/SessionContext.jsx`, `src/frontend/src/layouts/PagosLayout.jsx` | `SessionContext` usa `useReducer` y deriva `isAuthenticated`, `displayName` y `codigoLogin`; `PagosLayout` consume `useSession` y muestra usuario/cierre de sesión. |
| API `json-server` y CRUD | `src/frontend/src/services/pagosDemoService.js`, `src/frontend/src/pages/PagosDemoPage.jsx`, `src/frontend/src/pages/PagosDemoFormPage.jsx`, `src/frontend/db.json`, `src/frontend/vite.config.js`, `src/frontend/package.json` | `pagosDemoService` implementa `listPagosDemo`, `getPagoDemo`, `createPagoDemo`, `updatePagoDemo` y `deletePagoDemo` contra `/mock/pagosDemo`; las páginas muestran carga/error y permiten listar, crear, editar por `:id` y eliminar; `db.json` contiene `pagosDemo`; Vite redirige `/mock`; `npm run mock` inicia json-server. |
| Estados de carga y error | `src/frontend/src/pages/PagosDemoPage.jsx`, `src/frontend/src/pages/PagosDemoFormPage.jsx`, `src/frontend/src/pages/CobrosPage.jsx` | Las páginas tienen estados `cargando`/`error` y mensajes con `role="alert"`; el demo y Cobros muestran error de red o de API sin informar éxito. |
| `styled-components`, variante, tema y animación | `src/frontend/src/theme/PagosTheme.jsx`, `src/frontend/src/components/pagos/StyledButton.jsx`, `src/frontend/src/layouts/PagosLayout.jsx`, `src/frontend/src/index.css` | `PagosTheme` define temas claro/oscuro, `ThemeProvider`, `createGlobalStyle` y transición; `StyledButton` es `styled.button` con variante por `$variant` y transición; `PagosLayout` tiene el toggle; `index.css` define `@keyframes cobrar-lateral` y `.animate-cobrar` usado por el Dashboard. |

### 4. Referencias y verificación

El documento incluirá referencias de línea de la versión actual, pero las rutas y los nombres de
símbolos serán la referencia principal para resistir cambios menores. La tarea de
implementación verificará que cada ruta exista y que cada símbolo citado se encuentre en el
archivo; las pruebas existentes se citarán cuando respalden el requisito.

Pruebas de referencia:

- `src/frontend/src/layouts/PagosLayout.test.jsx` (layout, sesión, tema, logout).
- `src/frontend/src/pages/CobrosPage.test.jsx` (formulario, confirmación, errores, volver).
- `src/frontend/src/pages/PagosDemoPage.test.jsx` y `PagosDemoFormPage.test.jsx` (CRUD demo).
- `src/frontend/src/App.test.jsx` (ruta 404).
- `src/frontend/src/pages/DashboardPage.test.jsx` (estado de pago y navegación a Cobros).

## Risks / Trade-offs

- Las líneas cambian con el código → usar rutas y símbolos como referencia principal y líneas
  como apoyo; la tarea de verificación comprobará los archivos actuales.
- El requisito de `json-server` corresponde al demo aislado, no al cobro real → el documento
  debe explicar esa separación y no sugerir que `Pago` se persiste en `db.json`.
- El requisito de estilos puede parecer repartido entre styled-components y CSS → documentar
  `ThemeProvider`, variantes y transiciones en styled-components, y los `keyframes` de
  `index.css` como animación complementaria.
- El documento es estático → no se agrega automatización de validación de referencias; la
  revisión se apoya en la tarea de verificación y en las pruebas existentes.

## Migration Plan

No hay migración de datos ni despliegue. Solo se agrega el documento en
`src/documentacion/` y se verifica que las rutas citadas existan. Rollback: eliminar el
documento; no afecta la aplicación.

## Open Questions

Ninguna. El alcance es documental y las ubicaciones se basan en el código actual.
