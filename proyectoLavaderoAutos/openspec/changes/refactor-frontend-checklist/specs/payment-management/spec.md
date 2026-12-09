# Spec Delta

## Purpose

Registrar el cobro real de un lavado entregado y exponer las formas de pago, el pago asociado y
el precio de la categoría que necesitan el Dashboard y la pantalla Cobros.

## ADDED Requirements

### Requirement: Registrar pago

`POST /api/pagos` SHALL registrar el pago de un lavado enviando `codigoLavado` y
`codigoFormaPago`, y SHALL responder `201` con el pago creado. El backend SHALL generar
`fechaCobroLavado` con la fecha y hora del servidor y NO SHALL aceptarla del cuerpo.

#### Scenario: Cobro exitoso

- **WHEN** se envía un lavado `Entregado`, sin pago previo, con una forma de pago existente
- **THEN** se crea una fila en `Pago` y la respuesta es `201` con `codigoPago`, `codigoLavado`,
  `codigoFormaPago` y `fechaCobroLavado`

#### Scenario: Fecha generada por el servidor

- **WHEN** se envía `fechaCobroLavado` en el cuerpo del alta
- **THEN** el valor enviado se ignora y se persiste la fecha y hora del servidor

#### Scenario: Solicitud incompleta

- **WHEN** falta `codigoLavado` o `codigoFormaPago`
- **THEN** la respuesta es `400` y no se crea el pago

### Requirement: Validación del lavado y la forma de pago

El alta de un pago SHALL exigir que el lavado exista, que esté en estado `Entregado` y que la
forma de pago exista. NO SHALL registrar pagos para lavados en otros estados ni para códigos
inexistentes.

#### Scenario: Lavado inexistente

- **WHEN** se envía un `codigoLavado` que no existe
- **THEN** la respuesta es `400` y no se crea el pago

#### Scenario: Lavado no entregado

- **WHEN** se envía un lavado en estado distinto de `Entregado`
- **THEN** la respuesta es `409` y no se crea el pago

#### Scenario: Forma de pago inexistente

- **WHEN** se envía un `codigoFormaPago` que no existe
- **THEN** la respuesta es `400` y no se crea el pago

### Requirement: Un solo pago por lavado

El backend SHALL permitir como máximo un pago por lavado. Si el lavado ya tiene un pago, NO SHALL
crear otro y SHALL responder `409`.

#### Scenario: Pago duplicado

- **WHEN** se intenta registrar un pago para un lavado que ya tiene uno
- **THEN** la respuesta es `409`, se conserva el pago original y no se crea otro

#### Scenario: Pago en la base de datos

- **WHEN** se inspecciona el esquema
- **THEN** `Pago.codigoLavado` tiene una restricción única

### Requirement: Listar formas de pago

`GET /api/formas-pago` SHALL devolver las formas de pago existentes con `200` para que el
formulario de Cobros pueda construir el combobox.

#### Scenario: Catálogo disponible

- **WHEN** se solicita la lista de formas de pago con una sesión válida
- **THEN** la respuesta es `200` con `codigoFormaPago` y `formaPago` de cada fila

#### Scenario: Sin formas de pago

- **WHEN** no existen formas de pago
- **THEN** la respuesta es `200` con un arreglo vacío

### Requirement: Pago asociado al lavado

Las respuestas de `GET /api/lavados` y `GET /api/lavados/:id` SHALL incluir `pago` con el pago
del lavado o `null` si todavía no fue cobrado. Los filtros y el resto de la representación del
lavado SHALL conservarse.

#### Scenario: Lavado impago

- **WHEN** se consulta un lavado que no tiene pago
- **THEN** la respuesta incluye `pago: null`

#### Scenario: Lavado pagado

- **WHEN** se consulta un lavado que tiene pago
- **THEN** la respuesta incluye `pago` con `codigoPago`, `codigoLavado`, `codigoFormaPago` y
  `fechaCobroLavado`

### Requirement: Precio de la categoría en el lavado

La categoría incluida en las respuestas de lavados SHALL incluir su precio mediante
`PrecioCategoriaLavado`, con `codigoPrecioCategoriaLavado` y `precioCategoriaLavado`, para que
Cobros muestre el importe sin duplicarlo en el pago.

#### Scenario: Categoría con precio

- **WHEN** se consulta un lavado cuya categoría tiene precio
- **THEN** la categoría incluye los datos de `PrecioCategoriaLavado` y su
  `precioCategoriaLavado`

### Requirement: Pagos sin edición ni eliminación

La API real NO SHALL exponer operaciones para editar o eliminar pagos en este cambio; el pago
registrado SHALL conservarse y no SHALL formar parte de una auditoría funcional.

#### Scenario: Intento de modificación

- **WHEN** se solicita una operación de edición o eliminación sobre `/api/pagos`
- **THEN** la operación no está disponible y el pago permanece almacenado
