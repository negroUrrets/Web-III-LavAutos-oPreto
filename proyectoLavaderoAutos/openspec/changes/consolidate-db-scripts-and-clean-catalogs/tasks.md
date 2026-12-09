# Tasks

## 1. Script único

- [x] 1.1 Integrar en `src/databaseLavadero/script db/DataBaseLavadero.sql` las comprobaciones de duplicados de DNI/patente y la migración de `Lavado.utileria` a `DetalleUtileria` (copia, verificación, eliminación de columna y reejecución segura), actualizar la cabecera y verificar el script dos veces en una base scratch, incluida una scratch con `Lavado.utileria` para probar la migración, y una vez sobre `DataBaseLavadero`
- [x] 1.2 Eliminar `Migracion_Unicidad_DNI_Patente.sql` y `Migracion_LavadoUtileria.sql`, verificar que el directorio contenga un solo `.sql`, que no queden referencias a esos nombres y que el script no contenga las filas de prueba `Categoria/Marca/Modelo 1793639014338-6111`

## 2. Limpieza de la base

- [x] 2.1 Reasignar el vehículo 275 (`DF-587-GG`) del modelo 100 al modelo 43 (`Daily`, Iveco) y verificar que conserve su lavado 428 y sus filas de `DetalleUtileria`
- [x] 2.2 Verificar dependencias, eliminar el vehículo de prueba 90, el cliente 105 y la persona 105, y luego el modelo 100, la marca 91 y la categoría 94; verificar que `CategoriaVehiculo`, `MarcaVehiculo` y `ModeloVehiculo` queden con 3, 9 y 9 filas documentadas y que el vehículo 275 conserve su lavado
- [x] 2.3 Respaldar y eliminar `DataBaseLavaderoVerify`; verificar en `sys.databases` que solo quede `DataBaseLavadero` para el proyecto
- [x] 2.4 Ejecutar la suite backend (`npm test` en `src/backend`) y volver a consultar los catálogos por el patrón `Categoria %-`, `Marca %-` y `Modelo %-`; si vuelven a aparecer filas de prueba, corregir la limpieza de los fixtures en este cambio

## 3. Verificación

- [x] 3.1 Verificar que los catálogos de `CategoriaVehiculo`, `MarcaVehiculo` y `ModeloVehiculo` devuelvan solo las filas documentadas (3/9/9) y que `DF-587-GG` figure con `Daily`; registrar el resultado
- [x] 3.2 Ejecutar `openspec validate consolidate-db-scripts-and-clean-catalogs --strict` y registrar el resultado

## Workflow follow-up

- Archivar `add-lavado-utilerias` antes de sincronizar o archivar este cambio, para que la especificación principal ya incluya `DetalleUtileria` y su migración.
- Archivar este cambio después de la revisión del proyecto y verificar el resultado.
