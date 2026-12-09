# Spec Delta

## MODIFIED Requirements

### Requirement: Base de datos DataBaseLavadero

El esquema SHALL definir la base de datos `DataBaseLavadero` en Microsoft SQL Server, creada
por el script solo cuando no exista. Para este proyecto SHALL existir una sola base de datos;
NO SHALL crearse ni mantenerse bases auxiliares o de verificación como
`DataBaseLavaderoVerify`.

#### Scenario: Creación inicial

- **WHEN** el script se ejecuta sobre una instancia de SQL Server sin la base
- **THEN** se crea la base de datos `DataBaseLavadero` con el esquema documentado

#### Scenario: Base ya existente

- **WHEN** el script se ejecuta y la base `DataBaseLavadero` ya existe
- **THEN** el script no elimina la base ni sus datos existentes

#### Scenario: Base única

- **WHEN** se inspeccionan las bases del proyecto en la instancia
- **THEN** solo existe `DataBaseLavadero` y no quedan bases auxiliares ni de verificación

### Requirement: Ubicación y versionado del script

El script SQL SHALL versionarse dentro del directorio `src/databaseLavadero/script db/` del
repositorio. El directorio SHALL contener un único script `DataBaseLavadero.sql` que incluya la
creación del esquema, los datos iniciales, las restricciones de unicidad y la migración de
`Lavado.utileria` a `DetalleUtileria`; NO SHALL existir un archivo de migración separado.

#### Scenario: Script ubicado en el directorio acordado

- **WHEN** se implementa el cambio
- **THEN** el archivo `.sql` existe dentro de `src/databaseLavadero/script db/`

#### Scenario: Script único

- **WHEN** se inspecciona `src/databaseLavadero/script db/`
- **THEN** existe un solo archivo `.sql` y no quedan migraciones separadas

#### Scenario: Migración incluida

- **WHEN** el script se ejecuta sobre una base existente con `Lavado.utileria`
- **THEN** copia los valores a `DetalleUtileria`, verifica la copia y elimina la columna, igual que la migración anterior

## ADDED Requirements

### Requirement: Catálogos de vehículo sin datos de prueba

La base SHALL contener en `CategoriaVehiculo`, `MarcaVehiculo` y `ModeloVehiculo` solo las
filas documentadas en los datos iniciales. Las filas generadas por pruebas con el patrón
`Categoria <sufijo>`, `Marca <sufijo>` o `Modelo <sufijo>` NO SHALL persistir. Si un vehículo
existente usa una fila de prueba, SHALL reasignarse a una fila documentada antes de eliminarla.

#### Scenario: Catálogos limpios

- **WHEN** se ejecuta el script y se limpian los datos de prueba
- **THEN** `CategoriaVehiculo` tiene 3 filas, `MarcaVehiculo` 9 y `ModeloVehiculo` 9, todas documentadas

#### Scenario: Sin filas de prueba

- **WHEN** se consultan los catálogos después de una ejecución de pruebas
- **THEN** no existen filas cuyos nombres sigan el patrón de prueba con sufijos numéricos

#### Scenario: Vehículo real conservado

- **WHEN** se elimina una fila de catálogo de prueba usada por un vehículo real
- **THEN** el vehículo y sus lavados se conservan y el vehículo queda asociado a una fila documentada
