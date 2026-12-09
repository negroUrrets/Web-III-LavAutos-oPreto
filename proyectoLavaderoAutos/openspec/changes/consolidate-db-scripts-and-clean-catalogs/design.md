# Design

## Context

Ver `proposal.md` - Why. El directorio de scripts tiene el script base y dos migraciones; la
base `DataBaseLavaderoVerify` quedó como copia de verificación. En los catálogos quedaron
filas de una ejecución de pruebas (`Categoria/Marca/Modelo 1793639014338-6111`), y el modelo de
prueba 100 está usado por el vehículo real `DF-587-GG` (código 275, lavado 428) y por un
vehículo de prueba (código 90, sin lavados). El vehículo real se reasignará a `Daily` (43).

## Goals / Non-Goals

**Goals:**

- Un solo script `DataBaseLavadero.sql` que cubra esquema, seed, unicidad y migración.
- Una sola base: `DataBaseLavadero`.
- Catálogos de vehículo sin filas de prueba, conservando el vehículo real y su lavado.
- Sin cambios de código de frontend ni backend.

**Non-Goals:**

- Cambiar el modelo de datos, los endpoints o los comboboxes.
- Eliminar datos reales distintos de la reasignación del vehículo 275.
- Implementar una limpieza automática permanente de datos de prueba en producción.

## Decisions

### 1. Script único e idempotente

Se parte de `DataBaseLavadero.sql` y se le incorporan:

- Las comprobaciones de duplicados de DNI y patente (`THROW 51000`/`51001`) antes de crear los
  índices únicos, tomadas de `Migracion_Unicidad_DNI_Patente.sql`.
- La sección de migración de `Lavado.utileria` a `DetalleUtileria` (copia, verificación y
  eliminación de la columna), tomada de `Migracion_LavadoUtileria.sql`. La sección usa SQL
  dinámico para que el script compile cuando la columna ya no existe y sea seguro reejecutarlo.
- La cabecera actualizada: un solo archivo, alcance de esquema, seed, unicidad y migración.

Se eliminan `Migracion_Unicidad_DNI_Patente.sql` y `Migracion_LavadoUtileria.sql`. El script
se prueba dos veces en una base scratch y una vez sobre `DataBaseLavadero`; no debe fallar ni
duplicar filas.

### 2. Base única

Antes de eliminar `DataBaseLavaderoVerify` se hace un respaldo. Luego se pone en modo
`SINGLE_USER WITH ROLLBACK IMMEDIATE` y se elimina. Se verifica que `sys.databases` solo
muestre `DataBaseLavadero` para el proyecto y que ningún script cree bases auxiliares.

### 3. Limpieza de catálogos

Orden para no violar claves foráneas:

1. `UPDATE Vehiculo SET modeloVehi = 43 WHERE codigoVehi = 275;` (vehículo real a `Daily`).
2. Verificar que el vehículo de prueba 90 no tenga lavados; eliminarlo.
3. Verificar que el cliente 105 solo tenga ese vehículo; eliminar su fila de `Cliente` y su
   `Persona`.
4. Verificar que el modelo 100 no tenga vehículos, que la marca 91 no tenga modelos y que la
   categoría 94 no tenga marcas; eliminarlos en ese orden.
5. Verificar los conteos: 3 categorías, 9 marcas, 9 modelos; y que el vehículo 275 conserve su
   lavado 428 y sus filas de `DetalleUtileria`.

La limpieza se hace una vez sobre la base actual; el script no inserta esas filas y no debe
volver a crearlas.

### 4. Higiene de pruebas

Después de ejecutar la suite backend se consultan los catálogos por nombres con el patrón
`Categoria %-`, `Marca %-` y `Modelo %-`. Si vuelven a aparecer, se corregirá la limpieza de
los fixtures (`createBaseFixtures`/`removeBaseFixtures`) en el mismo cambio; si no aparecen, se
documenta que la fuga fue de una ejecución interrumpida y no se cambia código.

### 5. Sin cambios de frontend/backend

Los comboboxes consumen `GET /api/categorias-vehiculo`, `/api/marcas-vehiculo` y
`/api/modelos-vehiculo`; al limpiar las filas, las opciones extra desaparecen. No se agrega
filtrado ni se modifica la UI.

## Risks / Trade-offs

- La eliminación de la base de verificación y de filas de catálogo es destructiva → respaldo
  previo, verificación de dependencias y confirmación del usuario para la reasignación del
  vehículo real.
- El script consolidado podría romper una base nueva o existente → pruebas en scratch y en la
  base actual, dos ejecuciones, y revisión de las secciones de migración.
- `add-lavado-utilerias` sigue sin archivar y es el origen de `DetalleUtileria` y de la
  migración → archivar ese cambio antes de sincronizar/archivar este para que la
  especificación principal ya incluya esa tabla y su migración.

## Migration Plan

1. Respaldar `DataBaseLavadero` y `DataBaseLavaderoVerify`.
2. Reasignar y limpiar los catálogos; verificar dependencias y conteos.
3. Eliminar `DataBaseLavaderoVerify`.
4. Reemplazar los tres scripts por el script único y probarlo dos veces en scratch y sobre
   `DataBaseLavadero`.
5. Ejecutar la suite backend y volver a verificar los catálogos.
6. Rollback: restaurar los respaldos; no se propone una migración inversa automática.

## Open Questions

Ninguna. El modelo para `DF-587-GG` fue confirmado como `Daily` (43).
