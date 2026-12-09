# Spec Delta

## MODIFIED Requirements

### Requirement: Resultados de lavados

El registro de lavados SHALL mostrar una fila por lavado con `N° Lavado`, `Categoria` y
`Patente` en modo solo lectura, su botón `+info` y el estado de pago: `PAGADO` cuando el lavado
tiene pago, o `IMPAGO` y el botón `COBRAR` cuando no lo tiene.

#### Scenario: Filas de lavados

- **WHEN** la consulta devuelve lavados
- **THEN** se ve una fila por lavado con su número, categoría, patente, botón `+info` y estado
  de pago

#### Scenario: Sin lavados

- **WHEN** la consulta no devuelve lavados
- **THEN** el registro no muestra filas

#### Scenario: Lavado impago

- **WHEN** un lavado no tiene pago asociado
- **THEN** la fila muestra `IMPAGO` y el botón `COBRAR`

#### Scenario: Lavado pagado

- **WHEN** un lavado tiene pago asociado
- **THEN** la fila muestra `PAGADO` y no muestra el botón `COBRAR`

#### Scenario: Botón COBRAR animado

- **WHEN** se muestra el botón `COBRAR` de un lavado impago
- **THEN** el botón tiene un desplazamiento lateral que se detiene al pasar el puntero

#### Scenario: Navegación a Cobros

- **WHEN** se hace clic en `COBRAR` de un lavado impago
- **THEN** la aplicación abre Cobros para ese lavado y conserva el origen del Dashboard para
  poder volver con la misma búsqueda y resultados
