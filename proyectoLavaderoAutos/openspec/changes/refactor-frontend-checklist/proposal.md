# Proposal

## Why

El frontend actual todavía no cumple varios requisitos de la checklist de la cátedra y el
Dashboard no permite cobrar los lavados entregados. Además, el diseño actualizado incorpora
`Pago`, `FormaPago` y `PrecioCategoriaLavado`, por lo que el cobro debe integrarse con la API
real, SQL Server y la pantalla de Cobros seleccionada desde el Dashboard.

La solución implementa los requisitos de la checklist dentro del frontend de Pagos, sin aplicar
el layout, el contexto, el tema ni la ruta 404 al Dashboard. El CRUD de demostración con
`json-server` queda en un módulo separado de Pagos y no interviene en el cobro real.

## What Changes

- **Base de datos**: agregar `FormaPago`, `Pago` y `PrecioCategoriaLavado`; vincular
  `CategoriaLavado` con `PrecioCategoriaLavado`; garantizar un solo `Pago` por `Lavado`; cargar
  los catálogos iniciales y migrar de forma idempotente la base existente.
- **Backend**: agregar modelos y asociaciones; `GET /api/formas-pago`; `POST /api/pagos` para
  registrar un cobro de un lavado `Entregado`, con `codigoFormaPago` y `fechaCobroLavado`
  generada por el servidor. Incluir el pago y el precio de la categoría en las representaciones
  de lavado que consume el frontend.
- **Precios**: `Basico` = 20.000, `Completo` = 30.000 y `Premium` = 40.000, mediante
  `PrecioCategoriaLavado` (`BIGINT`). Las formas de pago iniciales son `Efectivo`,
  `Transferencia` y `Tarjeta`.
- **Frontend de Pagos**: `PagosLayout` con menú y `Outlet`, contexto de sesión con `useReducer`
  y valores derivados, `styled-components` con variante/tema/animación, ruta paramétrica
  `/cobros/:codigoLavado` y página 404. Todo esto queda fuera del Dashboard.
- **Pantalla Cobros**: muestra `N° Lavado`, `Patente`, `Lavado`, combobox `Forma Pago`, `Precio`
  de la categoría, botones `COBRAR` y `Volver`. `COBRAR` pide confirmación con el texto
  `Seguro que desea registrar el cobro?`; al aceptar registra el pago y al cancelar permanece en
  la pantalla. Al completar el cobro vuelve al Dashboard de origen para reflejar `PAGADO`.
- **Dashboard**: en `Registro de Lavados`, los lavados sin pago muestran `IMPAGO` y el botón
  animado `COBRAR`; los lavados con pago muestran `PAGADO`. El botón navega a Cobros. El resto
  del Dashboard no se modifica y no usa los requisitos de la checklist.
- **Demo json-server**: agregar un módulo aislado `/pagos/demo` con CRUD sobre `pagosDemo` en
  `/mock/pagosDemo`, únicamente para cumplir el requisito de la checklist. No usa SQL Server,
  no modifica el pago real y no reemplaza a Cobros.
- **Dependencias**: agregar `styled-components` para el frontend de Pagos y `json-server` solo
  para el demo de desarrollo.
- **Pruebas y documentación**: cubrir esquema/seed, API de pagos, representación de lavados,
  Cobros, Dashboard, demo, contexto, tema y 404; actualizar README y ejecutar lint, pruebas y
  build.

## Capabilities

### New Capabilities

- `payment-management`: registro y consulta de pagos reales, catálogo de formas de pago y datos
  de pago/precio asociados a los lavados.
- `cobros-page`: shell de Pagos con menú/Outlet, sesión global derivada, tema y 404, más la
  pantalla Cobros con formulario, confirmación y navegación al Dashboard.
- `pagos-demo`: CRUD de demostración con `json-server` en `/pagos/demo`, separado del cobro
  real y usado solo para el requisito de la checklist.

### Modified Capabilities

- `database-schema`: nuevas tablas y relaciones de pago/forma de pago/precio de categoría,
  unicidad del pago por lavado, datos iniciales y migración idempotente.
- `dashboard-page`: el registro de lavados incorpora `PAGADO`/`IMPAGO` y el botón `COBRAR` con
  navegación a Cobros; el resto de la pantalla conserva su comportamiento.

## Impact

- Base de datos: `src/databaseLavadero/script db/DataBaseLavadero.sql` y verificaciones de la
  base de prueba; migración idempotente de las tablas y columnas nuevas.
- Backend: nuevos modelos `Pago`, `FormaPago` y `PrecioCategoriaLavado`; asociaciones en
  `models/index.js`; servicios, controllers y rutas de pagos/formas de pago; inclusión de pago y
  precio en `lavadoService`; seeds y pruebas.
- Frontend: `App.jsx`; nuevas páginas/layout/contexto/tema/servicios de Pagos; cambios acotados
  en `DashboardPage.jsx`; `vite.config.js` y `db.json` para el demo; pruebas y README.
- Dependencias nuevas: `styled-components` (runtime del frontend de Pagos) y `json-server`
  (solo desarrollo del demo).
- API: `POST /api/pagos` y `GET /api/formas-pago`; las respuestas de lavado agregan `pago` y el
  precio de la categoría. No se agregan endpoints de edición o eliminación de pagos ni auditoría.

## Risks and Open Decisions

- El diagrama muestra `Lavado 1 -> * Pago`, pero la decisión aprobada es un único pago por
  lavado; el esquema y la API aplican unicidad sobre `Pago.codigoLavado` y responden `409` ante
  un segundo pago.
- El requisito literal de `json-server` no se aplica al cobro real; se cumple en el módulo demo
  separado. El frontend de Cobros y el backend real no dependen de `json-server`.
- `PrecioCategoriaLavado` reemplaza el campo plano de precio; la migración debe asignar precios a
  las categorías existentes sin eliminar datos.
- La regla de un pago por lavado no permite corregir un cobro desde la interfaz; una anulación o
  edición de pagos queda fuera de este cambio.
- El Dashboard conserva su estructura y estilos; solo cambia la fila de lavados para mostrar el
  estado de pago y la acción de cobro.
