# Tasks

## 1. Esquema y migración

- [x] 1.1 Ampliar `src/databaseLavadero/script db/DataBaseLavadero.sql` con `PrecioCategoriaLavado`, `FormaPago`, `Pago`, la FK `CategoriaLavado.codigoPrecioCategoriaLavado`, la unicidad de `Pago.codigoLavado`, los precios 20.000/30.000/40.000, las formas Efectivo/Transferencia/Tarjeta y la migración idempotente; verificar recreando `DataBaseLavaderoTest` con `npm run test:setup` y consultando tablas, columna, filas y restricción
- [x] 1.2 Verificar que la migración existente asigne precio a `Basico`, `Completo` y `Premium` y aborte sin eliminar datos ante una categoría no contemplada; registrar la verificación SQL y la limitación si SQL Server no está disponible
- [x] 1.3 Si se conserva `src/databaseLavadero/script db/scriptDataBaseLavadero.sql`, sincronizarlo con el script canónico; verificar que ambos tengan el mismo esquema y seeds

## 2. Modelos y semillas del backend

- [x] 2.1 Crear los modelos `FormaPago`, `PrecioCategoriaLavado` y `Pago`, agregar las asociaciones en `src/backend/models/index.js` y el campo obligatorio `codigoPrecioCategoriaLavado` en `CategoriaLavado`; actualizar `categoriaLavadoService` y sus validaciones; verificar con pruebas de modelos y de categorías
- [x] 2.2 Actualizar `catalogSeedService`, `scripts/seed.js`, `scripts/seedDemo.js` y `tests/helpers/fixtures.js` para crear/limpiar precios y formas de pago; verificar que `catalogSeed.test.js` y los fixtures no dejen categorías sin precio

## 3. API real de pagos

- [x] 3.1 Implementar `GET /api/formas-pago` y `POST /api/pagos` con servicio, controller y ruta protegida; validar lavado existente y `Entregado`, forma existente, pago duplicado y fecha del servidor; verificar con pruebas de éxito, `400`, `409` y fecha generada
- [x] 3.2 Incorporar `pago` y `categoria.precioCategoria` en `lavadoService` y en las respuestas de lista/detalle; asegurar que no exista referencia directa `Pago -> Cliente`; verificar con pruebas de `GET /api/lavados`, `GET /api/lavados/:id` y `GET /api/categorias-lavado`

## 4. Frontend de Pagos y Cobros

- [x] 4.1 Agregar `styled-components`; crear `SessionProvider` con `useReducer` y valores derivados, `ThemeModeProvider`/tema, `PagosLayout` con menú y `Outlet`, `NotFoundPage` y las rutas `/cobros/:codigoLavado` y `/pagos/demo`; verificar navegación, sesión, cierre, tema y 404 con pruebas
- [x] 4.2 Crear `cobrosService`, `CobrosPage` y sus componentes con props; mostrar `N° Lavado`, `Patente`, `Lavado`, combobox de formas de pago y precio de la categoría; implementar validación, confirmación exacta, cancelación, alta, error, lavado ya pagado y `Volver` al origen; verificar con pruebas de Cobros
- [x] 4.3 Renderizar las formas de pago y los registros del demo con `map`/`key` y manejar el formulario con `useState` sin mutar arreglos; verificar el requisito de componentes/lista/estado en las pruebas de Pagos

## 5. Dashboard

- [x] 5.1 Agregar en cada fila de `Registro de Lavados` el estado `PAGADO` o `IMPAGO` según `lavado.pago`, el botón `COBRAR` animado que se detiene al pasar el puntero y la navegación a `/cobros/:codigoLavado` conservando el origen; verificar que `+info`, filtros y el resto del Dashboard no cambien y actualizar `DashboardPage.test.jsx`

## 6. Demo json-server

- [x] 6.1 Agregar `json-server`, `db.json` con `pagosDemo`, script `mock`, proxy `/mock` en Vite, `pagosDemoService`, listado y formulario de alta/edición/eliminación en `/pagos/demo`; verificar listar, crear, editar por `:id`, eliminar, validación y error con pruebas y con `npm run mock`
- [x] 6.2 Documentar el demo y sus comandos en el README; verificar que el demo no llame a `/api/pagos` ni modifique SQL Server y que Cobros siga funcionando con la API real

## 7. Integración y verificación

- [x] 7.1 Ejecutar `npm run test:setup` y `npm test` en el backend, `npm test`, `npm run lint` y `npm run build` en el frontend, y registrar resultados y limitaciones de SQL Server
- [x] 7.2 Ejecutar `openspec validate refactor-frontend-checklist --strict` y registrar el resultado
- [x] 7.3 Aplicar con respaldo previo la migración actualizada sobre la base real `DataBaseLavadero` y verificar que `GET /api/categorias-lavado` responda `200` con `Basico`, `Completo` y `Premium`, que `GET /api/lavados` no falle por tablas faltantes y que la página de Nuevo Lavado muestre la selección de categorías; registrar la verificación

## Workflow follow-up

- Archivar el cambio después de la revisión del proyecto.
- Verificar el resultado archivado y las especificaciones principales actualizadas.
