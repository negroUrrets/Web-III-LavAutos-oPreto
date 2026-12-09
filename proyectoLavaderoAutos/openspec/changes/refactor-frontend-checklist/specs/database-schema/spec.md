# Spec Delta

## ADDED Requirements

### Requirement: Tabla PrecioCategoriaLavado

La base de datos SHALL contener la tabla `PrecioCategoriaLavado` con clave primaria
`codigoPrecioCategoriaLavado` (bigint, identity) y el atributo `precioCategoriaLavado` (bigint,
obligatorio).

#### Scenario: Precio almacenado

- **WHEN** se registra un precio de categoría de lavado
- **THEN** la fila se almacena con un `codigoPrecioCategoriaLavado` único y su
  `precioCategoriaLavado`

### Requirement: Tabla FormaPago

La base de datos SHALL contener la tabla `FormaPago` con clave primaria `codigoFormaPago`
(bigint, identity) y el atributo `formaPago` (varchar, obligatorio).

#### Scenario: Forma de pago almacenada

- **WHEN** se registra una forma de pago
- **THEN** la fila se almacena con un `codigoFormaPago` único y su `formaPago`

### Requirement: Tabla Pago

La base de datos SHALL contener la tabla `Pago` con clave primaria `codigoPago` (bigint,
identity), `codigoLavado` (bigint, obligatorio), `codigoFormaPago` (bigint, obligatorio) y
`fechaCobroLavado` (datetime2, obligatorio). `codigoLavado` SHALL referenciar
`Lavado.codigoLavado` y `codigoFormaPago` SHALL referenciar `FormaPago.codigoFormaPago`.

#### Scenario: Pago con referencias válidas

- **WHEN** se registra un pago con un lavado y una forma de pago existentes
- **THEN** la fila se almacena en `Pago` con un `codigoPago` único y su fecha de cobro

#### Scenario: Pago con referencias inexistentes

- **WHEN** se intenta registrar un pago con un lavado o una forma de pago inexistente
- **THEN** la clave foránea correspondiente rechaza la operación

### Requirement: Un solo pago por lavado en el esquema

La base de datos SHALL imponer un máximo de una fila en `Pago` por `codigoLavado` mediante una
restricción única.

#### Scenario: Segundo pago rechazado

- **WHEN** se intenta insertar otro pago para un lavado que ya tiene uno
- **THEN** la restricción única rechaza la inserción

### Requirement: Relación Lavado, Pago y FormaPago

El pago SHALL pertenecer a un lavado mediante `Pago.codigoLavado` y a una forma de pago mediante
`Pago.codigoFormaPago`. La tabla `Pago` NO SHALL contener una referencia directa a `Cliente`.

#### Scenario: Pago asociado al lavado

- **WHEN** se registra un pago
- **THEN** el cliente se obtiene mediante `Pago -> Lavado -> Vehiculo -> Cliente`, sin una
  referencia directa a `Cliente` en `Pago`

### Requirement: Datos iniciales de FormaPago

El script SHALL insertar de forma idempotente las formas de pago `Efectivo`, `Transferencia` y
`Tarjeta`, sin duplicar ni sobrescribir filas existentes.

#### Scenario: Formas de pago iniciales

- **WHEN** el script termina de ejecutarse sobre una base sin esas formas de pago
- **THEN** `FormaPago` contiene `Efectivo`, `Transferencia` y `Tarjeta`

#### Scenario: Formas de pago existentes

- **WHEN** el script se ejecuta dos veces
- **THEN** no se duplican las formas de pago

### Requirement: Datos iniciales de PrecioCategoriaLavado

El script SHALL insertar de forma idempotente los precios `Basico` = 20.000, `Completo` = 30.000
y `Premium` = 40.000 en `PrecioCategoriaLavado`, y SHALL asignarlos a las categorías de lavado
correspondientes.

#### Scenario: Precios iniciales

- **WHEN** el script termina de ejecutarse sobre una base sin esos precios
- **THEN** existen las filas de precio 20.000, 30.000 y 40.000 y las categorías `Basico`,
  `Completo` y `Premium` apuntan a la fila correspondiente

#### Scenario: Precios existentes

- **WHEN** el script se ejecuta dos veces
- **THEN** no se duplican los precios ni se sobrescriben los existentes

### Requirement: Migración de precios y pagos

El script SHALL crear las tablas y la columna nuevas de forma idempotente sobre una base
existente, asignar precios a `Basico`, `Completo` y `Premium` y abortar sin eliminar datos si
encuentra una categoría sin precio asignable.

#### Scenario: Base existente con las tres categorías

- **WHEN** se ejecuta la migración sobre una base con `Basico`, `Completo` y `Premium`
- **THEN** las tres categorías quedan asociadas a sus precios y las tablas de pago/formas de
  pago existen

#### Scenario: Categoría sin precio asignable

- **WHEN** existe una categoría distinta que no puede asociarse a un precio inicial
- **THEN** la migración aborta sin eliminar categorías ni datos existentes

#### Scenario: Reejecución segura

- **WHEN** la migración se ejecuta sobre una base ya actualizada
- **THEN** no duplica tablas, columnas, precios ni formas de pago y no falla

## MODIFIED Requirements

### Requirement: Tabla CategoriaLavado

La base de datos SHALL contener la tabla `CategoriaLavado` con clave primaria
`codigoCategoriaLavado` (bigint), el atributo `descripcionLavado` (varchar) y la clave foránea
`codigoPrecioCategoriaLavado` hacia `PrecioCategoriaLavado`, obligatoria.

#### Scenario: Categoría de lavado almacenada

- **WHEN** se registra una categoría de lavado
- **THEN** la fila se almacena en `CategoriaLavado` con un `codigoCategoriaLavado` único

#### Scenario: Categoría con precio existente

- **WHEN** se intenta registrar una categoría con un `codigoPrecioCategoriaLavado` inexistente
- **THEN** la clave foránea rechaza la operación

### Requirement: Datos iniciales de CategoriaLavado

El script SHALL insertar en `CategoriaLavado` las filas `Basico`, `Completo` y `Premium`, cada
una asociada a su fila de `PrecioCategoriaLavado` con precio 20.000, 30.000 y 40.000
respectivamente, sin duplicar ni sobrescribir filas existentes.

#### Scenario: Filas de categoría de lavado

- **WHEN** el script termina de ejecutarse
- **THEN** `CategoriaLavado` contiene `Basico`, `Completo` y `Premium`

#### Scenario: Categorías con sus precios

- **WHEN** el script termina de ejecutarse
- **THEN** `Basico` apunta al precio 20.000, `Completo` al precio 30.000 y `Premium` al precio
  40.000
