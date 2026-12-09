# Design

## Context

Ver `proposal.md` - Why. El código está estable en el commit de entrega `cf464b6` (código y
pruebas); los documentos posteriores solo agregan material de entrega. El informe debe ser una
guía de referencia, no una nueva especificación.

## Goals / Non-Goals

**Goals:**

- Indicar carpetas, archivos, rangos de líneas, símbolos y explicación para cada regla.
- Cubrir backend y frontend, aclarando el rol real de cada capa.
- Entregar un PDF legible, con texto seleccionable y fuente editable.
- Dejar registrado el commit/fecha de referencia.

**Non-Goals:**

- Cambiar código, lineamientos, reglas o estructura.
- Repetir el informe de entrega final o la guía de carpetas.
- Inventar líneas o atribuir al frontend validaciones que solo hace el backend.

## Decisions

### 1. Fuente y PDF

Se crea `src/documentacion/referencias_codigo_fuente.html` (CSS embebido, sin recursos externos)
y se imprime a `src/documentacion/Referencias_Codigo_Reglas_Negocio.pdf` con Edge headless, A4 y
saltos de página controlados. El HTML permite regenerar el PDF cuando cambien las líneas.

### 2. Snapshot de referencia

El documento indica:

- Repositorio: `https://github.com/negroUrrets/LavAutos-oPreto.git`.
- Commit de código y pruebas: `cf464b6`.
- Fecha de captura de líneas: 10/11/2026.
- Aclaración: los números de línea corresponden a ese snapshot; si el código cambia, se debe
  regenerar el documento.

Las líneas se obtienen con `Select-String`/`Get-Content` sobre los archivos actuales y se
verifican contra el commit indicado.

### 3. Estructura por regla

Cada sección tendrá una tabla con: capa (backend/frontend), archivo, líneas, símbolo/función,
qué hace y si aplica la regla o solo la refleja en la UI. Debajo, un fragmento de código con
números de línea y una explicación breve.

**Regla 1 — Un solo lavado activo por vehículo**
- Backend: `src/backend/services/lavadoActivoService.js` (`ESTADOS_BLOQUEANTES`,
  `assertSinLavadoActivo`); `src/backend/services/lavadoService.js` (`bloquearVehiculos`,
  `create`/`update` con `UPDLOCK, ROWLOCK` y 409); usos en `clienteService`/`vehiculoService`.
- Frontend: `src/frontend/src/services/lavadoService.js` (`ESTADOS_BLOQUEANTES`,
  `tieneLavadoActivo`); `src/frontend/src/pages/ClienteInfoPage.jsx` (`handleLavar`, aviso);
  páginas de lavado que muestran el 409 del backend.

**Regla 2 — Transiciones de estado y login de sesión**
- Backend: `src/backend/services/lavadoEstadoService.js` (`ESTADOS_INICIALES`, `TRANSICIONES`,
  `assertEstadoInicialPermitido`, `assertTransicionPermitida`); `lavadoService.create/update`;
  `src/backend/controllers/lavadosController.js` (login desde `req.session.codigoLogin`);
  `src/backend/services/authService.js`, `controllers/authController.js`,
  `middlewares/requireAuth.js`, `app.js` (sesión); `lavadoService` no acepta `login` del cuerpo.
- Frontend: `src/frontend/src/pages/LavadosPage.jsx` (`SECCIONES`, `handleAcceptAvance`,
  `updateLavado`); `NuevoLavadoPage.jsx` (filtra `Entregado`, envía estado);
  `EditarLavadoPage.jsx` (estado editable); `services/authService.js` y verificaciones de sesión
  en páginas/login/logout.

**Regla 3 — Rechazo de DNI y patentes duplicadas**
- Backend: `src/backend/services/clienteService.js` (`DNI_DUPLICADO`, búsqueda de `Persona`,
  reactivación y error único); `src/backend/services/vehiculoService.js`
  (`PATENTE_DUPLICADA`, `whereClavePatente`, creación/edición); `utils/normalizers.js`;
  `src/databaseLavadero/script db/DataBaseLavadero.sql` (`UQ_Persona_Dni`,
  `patenteClave`, `UQ_Vehiculo_PatenteClave`).
- Frontend: `NuevoClientePage.jsx` y `EditarClientePage.jsx` (pre-chequeo de DNI);
  `NuevoVehiculoPage.jsx` y `EditarVehiculoPage.jsx` (pre-chequeo de patente);
  `clientService`/`vehicleService` (propagación del mensaje 409). Se aclara que la restricción
  definitiva es del backend y de la base.

**Regla 4 — Alta conjunta de cliente y vehículo**
- Backend: `src/backend/services/clienteService.js` (`create` con transacción y `vehiculo`
  opcional, `crearVehiculoEnTransaccion`); `vehiculoService.crearEnTransaccion`; rollback.
- Frontend: `src/frontend/src/pages/NuevoClientePage.jsx` (una sola llamada a `createCliente`
  con `vehiculo`); `src/frontend/src/services/clientService.js` (payload compuesto); ausencia de
  la segunda llamada a `createVehiculo`.

**Regla 5 — Utilerías por lavado**
- Backend: `src/backend/models/DetalleUtileria.js`; `src/backend/models/index.js`
  (`belongsToMany` / `DetalleUtileria`); `src/backend/services/lavadoService.js`
  (`normalizarUtilerias`, `assertUtilidadesExisten`, `setUtilerias`, `include`);
  `src/databaseLavadero/script db/DataBaseLavadero.sql` (tabla `DetalleUtileria`).
- Frontend: `NuevoLavadoPage.jsx` (selección local, `utilerias`); `EditarLavadoPage.jsx`
  (precarga desde `lavado.utilerias`, envía el conjunto); `LavadoInfoPopup.jsx` (muestra
  `Utilerias`); `lavadoService.js` (endpoints).

### 4. Verificación

Se verifica que cada rango de líneas corresponda al archivo actual, que los fragmentos no estén
truncados de forma engañosa y que no haya secretos. Se extrae el texto del PDF para confirmar
las cinco secciones y se revisa el paginado.

## Risks / Trade-offs

- Los números de línea son un snapshot → commit/fecha visibles y fuente editable.
- El frontend solo refleja algunas reglas → se indica explícitamente en cada tabla.
- El PDF puede cortar líneas largas de código → snippets con `white-space: pre-wrap` y fuentes
  monoespaciadas pequeñas; revisar el resultado.

## Migration Plan

Sin migraciones. Se agregan dos archivos en `src/documentacion/`; no se modifica código. Para
actualizar, se edita el HTML y se regenera el PDF con Edge.

## Open Questions

Ninguna. El nombre del PDF puede ajustarse si el usuario lo prefiere.
