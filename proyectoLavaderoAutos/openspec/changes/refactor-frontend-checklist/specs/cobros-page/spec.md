# Spec Delta

## Purpose

Ofrecer un frontend de Pagos con los requisitos de la checklist de la cátedra y una pantalla
Cobros que registre el pago real de un lavado entregado seleccionado desde el Dashboard.

## ADDED Requirements

### Requirement: Shell de Pagos

La aplicación SHALL renderizar las rutas de Pagos dentro de un `PagosLayout` con un menú de
navegación y un `Outlet` que muestre la página seleccionada. El `PagosLayout` NO SHALL envolver
el Dashboard ni aplicar sus requisitos de checklist a esa pantalla.

#### Scenario: Navegación dentro de Pagos

- **WHEN** se selecciona una opción del menú de Pagos
- **THEN** la página correspondiente se renderiza dentro del `Outlet` sin recargar la aplicación

#### Scenario: Dashboard fuera del shell

- **WHEN** se accede al Dashboard
- **THEN** se muestra con su estructura actual, sin el menú, el tema ni el contexto de Pagos

### Requirement: Ruta paramétrica y 404

La pantalla Cobros SHALL estar disponible en `/cobros/:codigoLavado` y SHALL tomar el lavado
seleccionado desde el Dashboard. Una URL inexistente dentro de la aplicación SHALL mostrar una
página 404 con un enlace para volver.

#### Scenario: Acceso con lavado seleccionado

- **WHEN** se accede a `/cobros/:codigoLavado` con un lavado válido
- **THEN** la pantalla muestra los datos de ese lavado

#### Scenario: URL inexistente

- **WHEN** se accede a una ruta que no existe
- **THEN** se muestra la página 404 con una acción para volver

### Requirement: Sesión global derivada en Pagos

El frontend de Pagos SHALL mantener la sesión en un contexto global con `useReducer` y SHALL
exponer valores derivados como `isAuthenticated`, `displayName` y `codigoLogin`. El layout SHALL
mostrar el usuario y permitir cerrar sesión; sin una sesión válida SHALL redirigir al login.

#### Scenario: Sesión válida

- **WHEN** se abre Pagos con una sesión válida
- **THEN** el layout muestra el usuario y el estado derivado indica autenticado

#### Scenario: Cierre de sesión

- **WHEN** se cierra la sesión desde el layout
- **THEN** el estado global queda sin usuario y se vuelve al login

#### Scenario: Sin sesión

- **WHEN** se accede a una ruta de Pagos sin una sesión válida
- **THEN** la aplicación redirige al login

### Requirement: Tema, variante y animación de Pagos

El frontend de Pagos SHALL usar `styled-components` con un tema claro/oscuro conmutable, al menos
un componente con variante por props y una animación de entrada o transición. Estos estilos NO
SHALL modificar el Dashboard.

#### Scenario: Cambio de tema

- **WHEN** se activa el toggle de tema en Pagos
- **THEN** los componentes del frontend de Pagos cambian entre claro y oscuro sin recargar

#### Scenario: Variante y animación

- **WHEN** se muestra un botón o una tarjeta del frontend de Pagos
- **THEN** se aplica la variante correspondiente y la animación definida

### Requirement: Componentes, lista y estado del frontend de Pagos

El frontend de Pagos SHALL incluir al menos cinco componentes reutilizables con props, SHALL
renderizar una lista con `map` y `key`, y SHALL usar `useState` para el estado del formulario sin
modificar arreglos directamente.

#### Scenario: Lista renderizada con map y key

- **WHEN** se muestran las formas de pago o los registros del demo de Pagos
- **THEN** cada elemento se renderiza mediante `map` con una `key` estable

#### Scenario: Formulario controlado

- **WHEN** el usuario cambia la forma de pago o envía el formulario
- **THEN** el estado del formulario se actualiza sin mutar el arreglo de opciones

### Requirement: Datos de la pantalla Cobros

La pantalla Cobros SHALL mostrar `N° Lavado`, `Patente`, `Lavado`, un combobox `Forma Pago` y el
`Precio` de la categoría. `N° Lavado`, `Patente`, `Lavado` y `Precio` SHALL ser de solo lectura;
`Forma Pago` SHALL ofrecer las formas de pago del catálogo y SHALL ser obligatoria.

#### Scenario: Lavado seleccionado

- **WHEN** se abre Cobros para un lavado entregado
- **THEN** se muestran su número, patente, categoría y precio, y el combobox con las formas de
  pago disponibles

#### Scenario: Precio de la categoría

- **WHEN** la categoría del lavado tiene `PrecioCategoriaLavado`
- **THEN** el precio mostrado es `precioCategoriaLavado` en modo solo lectura

#### Scenario: Sin forma de pago seleccionada

- **WHEN** se intenta cobrar sin elegir una forma de pago
- **THEN** no se envía la solicitud y se muestra un mensaje de validación

### Requirement: Confirmación y registro del cobro

El botón `COBRAR` SHALL solicitar confirmación con el texto `Seguro que desea registrar el
cobro?`. Al aceptar SHALL enviar `codigoLavado` y `codigoFormaPago` a `POST /api/pagos`; al
cancelar NO SHALL enviar la solicitud y SHALL permanecer en la pantalla.

#### Scenario: Confirmar el cobro

- **WHEN** el usuario confirma el cobro de un lavado válido con una forma de pago
- **THEN** se registra el pago y la aplicación vuelve al Dashboard de origen para mostrar el
  lavado como `PAGADO`

#### Scenario: Cancelar el cobro

- **WHEN** el usuario cancela la confirmación
- **THEN** no se registra ningún pago y la pantalla Cobros conserva los datos seleccionados

#### Scenario: Error al registrar

- **WHEN** la API rechaza el pago por pago duplicado, lavado no entregado o error inesperado
- **THEN** la pantalla muestra un mensaje seguro y no informa éxito

### Requirement: Volver desde Cobros

El botón `Volver` SHALL regresar al Dashboard de origen conservando la búsqueda y los resultados
previos. Si no existe un origen registrado, SHALL navegar a `/dashboard`.

#### Scenario: Volver con origen

- **WHEN** se presiona `Volver` después de abrir Cobros desde el Dashboard
- **THEN** la aplicación regresa al Dashboard con la misma búsqueda y sus resultados

#### Scenario: Volver sin origen

- **WHEN** se abre Cobros directamente sin un origen
- **THEN** `Volver` navega a `/dashboard`

### Requirement: Lavado no disponible para cobro

La pantalla Cobros SHALL informar cuando el lavado no existe, ya tiene un pago o no está
disponible para cobro, sin enviar solicitudes.

#### Scenario: Lavado ya pagado

- **WHEN** se accede a Cobros para un lavado que ya tiene pago
- **THEN** se muestra el estado `PAGADO` y no se ofrece registrar otro pago

#### Scenario: Lavado inexistente

- **WHEN** el identificador de la ruta no corresponde a un lavado
- **THEN** se muestra un mensaje de error y una acción para volver
