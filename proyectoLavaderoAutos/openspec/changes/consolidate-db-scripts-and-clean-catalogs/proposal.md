# Proposal

## Why

El directorio `src/databaseLavadero/script db/` tiene hoy tres archivos: el script base y dos
migraciones. El diseño original preveía un único script. Además, en SQL Server quedaron dos
bases (`DataBaseLavadero` y `DataBaseLavaderoVerify`) cuando debe existir una sola. Por último,
los comboboxes de categoría, marca y modelo muestran al final filas de prueba
(`Categoria 1793639014338-6111`, `Marca 1793639014338-6111`, `Modelo 1793639014338-6111`)
que no pertenecen al seed; una de ellas está asociada a un vehículo real.

## What Changes

- **Script único**: fusionar `DataBaseLavadero.sql`, `Migracion_Unicidad_DNI_Patente.sql` y
  `Migracion_LavadoUtileria.sql` en un solo `DataBaseLavadero.sql` idempotente que crea el
  esquema, inserta los catálogos, aplica las restricciones de unicidad y ejecuta la migración
  de `Lavado.utileria` a `DetalleUtileria` en bases existentes. Eliminar los dos archivos de
  migración.
- **Base única**: respaldar y eliminar `DataBaseLavaderoVerify`; dejar únicamente
  `DataBaseLavadero`. Ningún script SHALL crear bases auxiliares.
- **Limpieza de catálogos**:
  - Reasignar el vehículo real `DF-587-GG` (código 275, cliente Negro Urrets) del modelo de
    prueba al modelo real `Daily` (código 43, Iveco, Camión), conservando su lavado 428 y sus
    utilerías.
  - Eliminar el vehículo de prueba 90 (`V1793639016646-95356`) y el cliente/persona de prueba
    105 (Ana Pérez, DNI 12345678), sin lavados asociados.
  - Eliminar el modelo 100, la marca 91 y la categoría 94 de prueba, después de verificar que
    no tengan otras referencias.
  - Verificar que `CategoriaVehiculo`, `MarcaVehiculo` y `ModeloVehiculo` contengan solo las
    filas documentadas (3 categorías, 9 marcas y 9 modelos).
- **Sin cambios de frontend**: los comboboxes leen los catálogos del backend; al limpiar los
  datos desaparecen las opciones extra. No se agrega filtrado ni se modifica la UI.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `database-schema`: script único versionado, base de datos única y catálogos de vehículo sin
  datos de prueba; la migración de utilerías queda incluida en el script.

## Impact

- SQL: `src/databaseLavadero/script db/DataBaseLavadero.sql` (un único archivo); se eliminan
  `Migracion_Unicidad_DNI_Patente.sql` y `Migracion_LavadoUtileria.sql`.
- Base de datos: `DataBaseLavadero` (reasignación y limpieza de filas de prueba) y eliminación
  de `DataBaseLavaderoVerify`.
- Frontend/backend: sin cambios de código; solo se verifica que los catálogos y comboboxes
  queden con las filas documentadas.
- Pruebas: verificar que la suite backend no vuelva a dejar filas de catálogo con el patrón de
  prueba; no se modifican pruebas salvo que la verificación detecte una fuga.

## Risks and Open Decisions

- La limpieza y la eliminación de la base de verificación son destructivas; se hará respaldo
  previo y verificación de claves foráneas antes de borrar. La reasignación del vehículo 275 a
  `Daily` fue confirmada por el usuario.
- El script consolidado debe seguir siendo idempotente y funcionar tanto en una base nueva como
  en una existente con `Lavado.utileria`. Se probará dos veces en una base scratch y una vez
  sobre la base actual.
- `add-lavado-utilerias` está implementado (10/10) pero todavía no archivado; introdujo
  `DetalleUtileria` y la migración. Conviene archivarlo antes de sincronizar o archivar este
  cambio para que la especificación principal ya incluya esa tabla y su migración.
- Las filas de prueba parecen provenir de una ejecución interrumpida de la suite backend. Si
  al ejecutar las pruebas vuelven a aparecer, se corregirá la limpieza de los fixtures en el
  mismo cambio.
