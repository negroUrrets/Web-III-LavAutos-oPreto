# Spec Delta

## Purpose

Cumplir el requisito de CRUD con `json-server` de la checklist mediante un módulo de
demostración aislado, sin intervenir en el cobro real ni en la base de datos del lavadero.

## ADDED Requirements

### Requirement: Módulo demo separado

La aplicación SHALL ofrecer un módulo de demostración en `/pagos/demo` que use exclusivamente
`json-server` sobre `/mock/pagosDemo`. El demo NO SHALL llamar a `/api/pagos` ni modificar
`Pago`, `Lavado` o cualquier tabla de SQL Server.

#### Scenario: Demo aislado

- **WHEN** se opera el demo de Pagos
- **THEN** los datos se guardan en `json-server` y el pago real y la base de datos no cambian

#### Scenario: Sin dependencia del demo

- **WHEN** el módulo demo no está disponible
- **THEN** la pantalla Cobros y el Dashboard continúan funcionando con la API real

### Requirement: Listado del demo

El demo SHALL listar los registros ficticios `pagosDemo` con al menos `concepto`, `importe` y
`formaPago`, mostrar estados de carga, error y vacío, y renderizar la lista con `map` y `key`.

#### Scenario: Listado con registros

- **WHEN** se abre `/pagos/demo`
- **THEN** se muestran los registros obtenidos de `/mock/pagosDemo`

#### Scenario: Error de red

- **WHEN** `json-server` no responde o devuelve un error
- **THEN** se muestra un mensaje de error y se permite reintentar

### Requirement: Alta y edición del demo

El demo SHALL permitir crear y editar registros `pagosDemo` mediante un formulario controlado
con `concepto` obligatorio, `importe` válido y `formaPago` válido. Si hay errores, NO SHALL
guardar y SHALL mostrar el mensaje correspondiente.

#### Scenario: Crear un registro

- **WHEN** se envía el formulario con datos válidos
- **THEN** el registro se crea en `json-server` y aparece en el listado

#### Scenario: Editar por parámetro

- **WHEN** se accede a `/pagos/demo/:id` y se guardan cambios válidos
- **THEN** se actualiza el registro correspondiente y se vuelve al listado

#### Scenario: Datos inválidos

- **WHEN** se envía el formulario sin concepto o con importe no válido
- **THEN** no se guarda y se muestra el error de validación

### Requirement: Eliminación del demo

El demo SHALL permitir eliminar un registro `pagosDemo` y SHALL actualizar el listado sin
eliminar datos reales.

#### Scenario: Eliminar un registro

- **WHEN** se confirma la eliminación de un registro del demo
- **THEN** el registro se borra de `json-server` y deja de mostrarse
