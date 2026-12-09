# Design

## Context

Ver `proposal.md` - Why. El proyecto usa React 19, Vite, Tailwind y React Router en el frontend,
y Express, Sequelize y SQL Server en el backend. `DashboardPage` ya lista los lavados entregados
por rango y abre el detalle con `+info`; el backend no tiene todavía `Pago`, `FormaPago` ni
precio de categoría. El diseño actualizado de `src/documentacion/` agrega esas entidades y los
prototipos de Cobros y del estado de pago del Dashboard.

Las rutas reales están protegidas con sesión de servidor y el frontend usa `fetch` con
`credentials: 'include'`. La base de prueba se crea con `src/backend/scripts/testDb.js` a partir
del script SQL canónico.

## Goals / Non-Goals

**Goals:**

- Persistir un pago real por lavado, con forma de pago y fecha generada por el servidor.
- Incorporar precios por categoría de lavado y exponerlos donde los necesita Cobros.
- Implementar el frontend de Pagos con los requisitos de la checklist, sin cambiar el Dashboard
  más allá de la fila de lavados.
- Ofrecer el CRUD de demostración con `json-server` en un módulo aislado.
- Mantener las reglas de lavado, la relación `Lavado -> Vehiculo -> Cliente` y las pantallas
  existentes.

**Non-Goals:**

- Editar o eliminar pagos, anular cobros o agregar auditoría funcional.
- Migrar clientes, vehículos o lavados a `json-server`.
- Aplicar el layout, tema o contexto global de Pagos al Dashboard o al resto del sistema.
- Reescribir el Dashboard con styled-components.
- Gestionar usuarios o agregar nuevas funcionalidades de seguridad fuera de la sesión existente.

## Decisions

### 1. Modelo de pago, forma de pago y precio

Se agregan tres tablas al esquema documentado:

- `PrecioCategoriaLavado`: `codigoPrecioCategoriaLavado` identity y
  `precioCategoriaLavado` bigint obligatorio.
- `FormaPago`: `codigoFormaPago` identity y `formaPago` varchar obligatorio.
- `Pago`: `codigoPago` identity, `codigoLavado` FK a `Lavado`, `codigoFormaPago` FK a
  `FormaPago`, `fechaCobroLavado` datetime2 obligatorio y restricción única sobre
  `codigoLavado`.

`CategoriaLavado` agrega la FK obligatoria `codigoPrecioCategoriaLavado`. El precio no se
duplica en `Pago`: Cobros lo obtiene navegando `Lavado -> CategoriaLavado ->
PrecioCategoriaLavado`.

Se elige `PrecioCategoriaLavado` en lugar de un campo plano porque el modelo y el esquema 2 lo
representan así. La relación `CategoriaLavado -> PrecioCategoriaLavado` permite asignar el
precio vigente sin introducir una columna redundante.

Aunque el diagrama muestra `Lavado 1 -> * Pago`, se aplica la decisión de negocio de un único
pago por lavado. La restricción única es la defensa final contra dos pagos concurrentes.

### 2. Datos iniciales y migración SQL

El script canónico `src/databaseLavadero/script db/DataBaseLavadero.sql` se amplía de forma
idempotente:

- Crear `PrecioCategoriaLavado`, `FormaPago` y `Pago` solo si no existen.
- Agregar `CategoriaLavado.codigoPrecioCategoriaLavado` si falta.
- Insertar precios 20.000, 30.000 y 40.000; formas `Efectivo`, `Transferencia` y `Tarjeta`.
- Asignar `Basico` 20.000, `Completo` 30.000 y `Premium` 40.000.
- Crear la restricción única de `Pago.codigoLavado`.
- Abortar sin eliminar datos si hay una categoría a la que no se puede asignar un precio
  inicial.

La copia `scriptDataBaseLavadero.sql`, si se conserva, debe quedar sincronizada con el script
canónico. La base de prueba se recrea desde el mismo script mediante `npm run test:setup`.

No se usa `sequelize.sync({ alter: true })`. La migración se revisa y ejecuta de forma explícita.

### 3. API de pagos y precios

Se agregan modelos Sequelize y asociaciones:

- `Lavado.hasOne(Pago, { foreignKey: 'codigoLavado', as: 'pago' })` y `Pago.belongsTo(Lavado)`.
- `FormaPago.hasMany(Pago)` y `Pago.belongsTo(FormaPago, { as: 'formaPago' })`.
- `CategoriaLavado.belongsTo(PrecioCategoriaLavado, { as: 'precioCategoria' })`.

`POST /api/pagos`:

- Requiere sesión válida.
- Acepta solo `codigoLavado` y `codigoFormaPago`.
- Verifica que el lavado exista, esté `Entregado` y no tenga pago.
- Verifica que la forma de pago exista.
- Crea el pago con `fechaCobroLavado = new Date()` en una transacción.
- Responde `201`, `400` por datos/referencias inválidas y `409` por lavado no entregado o pago
  duplicado. La violación de la restricción única también se traduce a `409`.

`GET /api/formas-pago` devuelve el catálogo de solo lectura. No se agregan endpoints de
edición/eliminación de pagos. `lavadoService` incorpora `pago` y
`categoria.precioCategoria` en las respuestas de lista y detalle.

La categoría de lavado requiere `codigoPrecioCategoriaLavado`; el servicio de categorías valida
ese campo y los fixtures/pruebas crean su precio. Esto evita categorías sin precio en Cobros.

### 4. Shell y checklist de Pagos

`PagosLayout` envuelve únicamente las rutas de Pagos. Contiene un menú compacto con `Dashboard`
y `Demo Pagos`, un `Outlet`, el toggle de tema y el usuario/cierre de sesión. Cobros se abre
desde el Dashboard con el lavado seleccionado. El Dashboard queda fuera de este layout.

El frontend de Pagos incorpora:

- `SessionProvider` con `useReducer` y valores derivados `isAuthenticated`, `displayName` y
  `codigoLogin`; consulta `fetchSessionData()` y redirige al login si no hay sesión.
- `ThemeModeProvider`, `ThemeProvider` y `GlobalStyle` de styled-components con tema claro/oscuro.
- `StyledButton` con variante por props y una animación de entrada/transición en el shell.
- `NotFoundPage` para la ruta comodín.
- Al menos cinco componentes con props (`PagosMenu`, `CobroForm`, `CobroField`,
  `FormaPagoSelect`, `PagoStatus`, `ConfirmDialog`, `StyledButton`).
- Estado con `useState` para el formulario y listas renderizadas con `map` y `key`.

El shell de Pagos no modifica ni envuelve las rutas existentes de clientes, vehículos, lavados o
Dashboard.

### 5. Pantalla Cobros

Ruta: `/cobros/:codigoLavado`. El Dashboard navega a esa ruta con
`state: { from: '/dashboard?...' }` para conservar la búsqueda.

La página:

- Carga el lavado con `GET /api/lavados/:id` y las formas de pago con
  `GET /api/formas-pago`.
- Muestra `N° Lavado`, `Patente`, `Lavado`, `Forma Pago` y `Precio`.
- Obtiene el precio de `lavado.categoria.precioCategoria.precioCategoriaLavado`.
- Mantiene la forma de pago seleccionada en `useState`; el precio y los datos del lavado son de
  solo lectura.
- Valida que haya forma de pago antes de abrir la confirmación.
- Muestra el popup con el texto exacto `Seguro que desea registrar el cobro?`.
- Al confirmar llama `POST /api/pagos`; al cancelar no llama a la API.
- Al completar el cobro navega al `from` del Dashboard (o `/dashboard` si no existe) y el
  Dashboard recarga los lavados para mostrar `PAGADO`.
- Si el lavado ya tiene pago muestra `PAGADO` y no permite otro cobro; si no existe o no está
  entregado, muestra un error seguro.
- El botón `Volver` navega al `from` o a `/dashboard`.

### 6. Dashboard: estado de pago y acción

Solo se modifica la fila de `Registro de Lavados`:

- Si `lavado.pago` existe, se muestra `PAGADO` y no se ofrece `COBRAR`.
- Si no existe, se muestra `IMPAGO` y `COBRAR`.
- `COBRAR` tiene una animación lateral definida con CSS/Tailwind y se detiene al pasar el
  puntero; no usa styled-components ni el tema de Pagos.
- `COBRAR` navega a `/cobros/:codigoLavado` conservando el origen.
- `+info` y el resto de la página no cambian.

El backend entrega `pago` en `GET /api/lavados`; no se agrega una consulta adicional por fila.

### 7. Demo con json-server

El demo se resuelve fuera de la API real:

- `db.json` contiene `pagosDemo` con `id`, `concepto`, `importe`, `formaPago`.
- Se agrega `npm run mock` con json-server sobre el puerto 3001 y un proxy `/mock` en Vite.
- `pagosDemoService` implementa listar, obtener, crear, actualizar y eliminar contra
  `/mock/pagosDemo`.
- `/pagos/demo` lista y permite crear/editar/eliminar; `/pagos/demo/:id` edita; el formulario
  es controlado y valida concepto/importe/forma de pago.
- El demo usa el shell de Pagos para demostrar layout, tema y lista con `map`/`key`, pero no
  importa servicios de Cobros ni de la API real.

### 8. Pruebas y verificación

- Backend: pruebas de `POST /api/pagos` (éxito, fecha del servidor, lavado inexistente/no
  entregado, forma inexistente, duplicado `409`), `GET /api/formas-pago`, pago y precio en
  lavados, seed de precios/formas y migración/restricción única.
- Frontend: pruebas de Cobros (datos, precio, validación, confirmación, cancelar, éxito, error,
  ya pagado, volver), shell/sesión/tema/404, Dashboard (`PAGADO`, `IMPAGO`, `COBRAR`, navegación)
  y demo (listado, alta, edición por parámetro, eliminación, errores).
- Ejecutar `npm test` y `npm run lint` en backend y frontend, `npm run test:setup` cuando
  corresponda y `npm run build` en frontend; registrar resultados y limitaciones.

## Risks / Trade-offs

- El diagrama 1:N contradice la regla de un pago por lavado → se documenta y se aplica la
  restricción única; cualquier necesidad futura de varios pagos requiere otro cambio aprobado.
- `PrecioCategoriaLavado` obliga a migrar categorías existentes → la migración asigna los tres
  precios conocidos y aborta de forma segura ante una categoría no contemplada.
- El demo con json-server agrega una dependencia y un servidor de desarrollo → queda aislado,
  no se usa en producción ni en Cobros, y se documenta como tal.
- El botón `COBRAR` depende de que el backend incluya `pago` → se cubre con pruebas de la
  representación de lavados y de la fila del Dashboard.
- Volver al Dashboard después del cobro recarga la búsqueda → se conserva el `from` y el
  Dashboard vuelve a consultar.
- La creación/edición de categorías ahora requiere precio → se actualizan fixtures, seeds y
  pruebas para no dejar categorías sin `codigoPrecioCategoriaLavado`.
- La base real puede quedar sin migrar aunque las pruebas pasen → `GET /api/categorias-lavado`
  falla y Nuevo Lavado no muestra categorías; la migración real es un requisito de cierre y se
  verifica en la tarea 7.3.

## Migration Plan

1. Revisar el script SQL y respaldar la base `DataBaseLavadero`.
2. Ejecutar la sección idempotente nueva sobre la base existente; verificar tablas, columna,
   precios, formas de pago y restricción única.
3. Recrear `DataBaseLavaderoTest` con `npm run test:setup` y ejecutar las pruebas backend.
4. Implementar backend y frontend; ejecutar pruebas, lint y build.
5. Aplicar la migración a `DataBaseLavadero` real con respaldo y verificar
   `GET /api/categorias-lavado`, `GET /api/lavados` y la selección de categorías en Nuevo Lavado;
   la base de prueba no sustituye este paso.
6. Rollback: revertir el código y las dependencias; las tablas y columnas nuevas no se eliminan
   automáticamente. No usar sincronización destructiva.

## Open Questions

Ninguna. Los valores iniciales, la regla de un pago por lavado, el shell de Pagos y el alcance
del demo fueron definidos en este cambio.
