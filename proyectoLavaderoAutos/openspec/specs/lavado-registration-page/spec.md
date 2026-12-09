# lavado-registration-page Specification

## Purpose

Página «Nuevo Lavado» del frontend que replica el prototipo, permite elegir utilerías,
categoría, detalles y estado, y registra el lavado del vehículo seleccionado con confirmación.

## Requirements

### Requirement: Página Nuevo Lavado

La aplicación SHALL mostrar una página «Nuevo Lavado» en
`/clientes/:id/vehiculos/:vehiculoId/lavar` con el título `Nuevo Lavado` y la patente del
vehículo, el panel de utilerías y categorías, el campo `Detalles`, el combobox de estado y los
botones `Registrar Lavado` y `Cancelar`.

#### Scenario: Acceso a la página

- **WHEN** se accede a la página «Nuevo Lavado» con una sesión válida
- **THEN** se muestra el título con la patente del vehículo, los paneles del prototipo y los botones `Registrar Lavado` y `Cancelar`

### Requirement: Utilerías del lavado

La página SHALL mostrar un checkbox por cada fila de `Utileria` y SHALL permitir seleccionar
una o varias utilerías para el lavado. Tildar o destildar SHALL modificar solo la selección de
este lavado y NO SHALL actualizar `estadoUtileria` del catálogo ni llamar a
`PUT /api/utilerias/:id`.

#### Scenario: Tildar una utilería

- **WHEN** se tilda el checkbox de una utilería
- **THEN** la utilería queda seleccionada para este lavado y su `estadoUtileria` en el catálogo no cambia

#### Scenario: Destildar una utilería

- **WHEN** se destilda el checkbox de una utilería
- **THEN** la utilería deja de estar seleccionada para este lavado y su `estadoUtileria` en el catálogo no cambia

#### Scenario: Varias utilerías

- **WHEN** se tildan varias utilerías
- **THEN** todas quedan seleccionadas para el mismo lavado sin modificar el catálogo

### Requirement: Categoría del lavado

La página SHALL mostrar un toggle por cada fila de `CategoriaLavado`, todos apagados al
entrar, y SHALL permitir un solo toggle encendido: al encender uno, el anterior SHALL volver a
su posición y color original.

#### Scenario: Seleccionar una categoría

- **WHEN** se enciende el toggle de una categoría
- **THEN** esa categoría queda seleccionada y el resto apagado

#### Scenario: Cambiar de categoría

- **WHEN** se enciende el toggle de otra categoría
- **THEN** el toggle anterior se apaga y sólo queda encendido el nuevo

### Requirement: Detalles del lavado

La página SHALL ofrecer un campo `Detalles` que acepta letras, números y espacios en blanco y
que se guarda en `detallesLavado`.

#### Scenario: Escribir detalles

- **WHEN** se tipea texto con letras, números y espacios en `Detalles`
- **THEN** el texto se conserva y se envía en `detallesLavado`

### Requirement: Estado del lavado

La página SHALL ofrecer un combobox con los estados `En Espera`, `Lavando` y `Terminado` y
SHALL guardar el código elegido en `estado`. `Entregado` NO SHALL ofrecerse en el alta.

#### Scenario: Elegir estado

- **WHEN** se elige una opción del combobox de estado
- **THEN** el código de ese estado se envía en `estado`

#### Scenario: Entregado no disponible

- **WHEN** se abre el combobox de estado de la página «Nuevo Lavado»
- **THEN** las opciones son `En Espera`, `Lavando` y `Terminado`, sin `Entregado`

### Requirement: Registrar el lavado

Al presionar `Registrar Lavado`, la página SHALL mostrar un popup de confirmación indicando que
se registrará el lavado del vehículo con su patente. Al aceptar SHALL crear el lavado
(`POST /api/lavados`) con el vehículo, la categoría, el estado, todas las utilerías tildadas
(`utilerias`), los detalles y el `login` de la sesión, y SHALL volver a la información del
cliente. Al cancelar SHALL cerrar el popup y restablecer el formulario a su estado original,
sin registrar.

#### Scenario: Confirmar el registro

- **WHEN** se presiona `Registrar Lavado` y luego `ACEPTAR` en el popup
- **THEN** se crea el lavado del vehículo con todas las utilerías tildadas y la aplicación vuelve a la información del cliente

#### Scenario: Cancelar en el popup

- **WHEN** se presiona `CANCELAR` en el popup de confirmación
- **THEN** no se registra el lavado y el formulario vuelve a su estado original en la misma página

#### Scenario: Sin utilerías tildadas

- **WHEN** se presiona `Registrar Lavado` sin ninguna utilería tildada
- **THEN** no se abre el popup de confirmación, no se registra el lavado y se muestra un aviso para seleccionar al menos una utilería

### Requirement: Cancelar la página

El botón `Cancelar` SHALL volver a la información del cliente sin registrar el lavado.

#### Scenario: Cancelar

- **WHEN** se presiona `Cancelar`
- **THEN** la aplicación vuelve a la información del cliente y no se registra ningún lavado

### Requirement: Verificación de sesión en Nuevo Lavado

La página SHALL verificar la sesión con `GET /api/auth/session` y redirigir a la página de inicio
de sesión cuando no haya una sesión válida.

#### Scenario: Sin sesión válida

- **WHEN** se accede a la página «Nuevo Lavado» sin una sesión válida
- **THEN** la aplicación redirige a la página de inicio de sesión
