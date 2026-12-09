# Proposal

## Why

Se necesita un documento que permita ubicar rápidamente, en el código real, las cinco reglas
principales del sistema: evitar dos lavados activos por vehículo, controlar las transiciones de
estado y el login de sesión, rechazar DNI/patentes duplicados, resolver el alta conjunta de
cliente y vehículo, y guardar las utilerías por lavado. La documentación existente explica el
diseño y la arquitectura, pero no señala los archivos, las funciones y los números de línea que
implementan cada regla en backend y frontend.

## What Changes

- Agregar un PDF en `src/documentacion/` con cinco secciones, una por regla, que indique:
  - carpeta, archivo, rango de líneas, función/símbolo y explicación de la responsabilidad;
  - fragmentos de código con numeración de línea;
  - la contraparte en backend y frontend;
  - la fecha y el commit de código usados como referencia, porque los números de línea cambian
    con el tiempo.
- Incluir una fuente HTML editable junto al PDF para poder regenerarlo.
- No modificar el comportamiento ni la estructura del sistema.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. Es documentación técnica; se declara `skip_specs: true` en `.openspec.yaml`.

## Impact

- Documentación: `src/documentacion/Referencias_Codigo_Reglas_Negocio.pdf` y
  `src/documentacion/referencias_codigo_fuente.html`.
- Sin cambios en backend, frontend, base de datos, API ni pruebas.
- El PDF se genera con Microsoft Edge headless; no agrega dependencias al proyecto.

## Risks and Open Decisions

- Los números de línea cambian al editar el código → el documento indicará commit y fecha, y
  cada referencia se verificará al generarlo; la fuente HTML permite regenerarlo.
- Algunas reglas se aplican solo en el backend y el frontend únicamente las pre-chequea o muestra
  el error → se distinguirá explícitamente “aplicación de la regla” de “reflejo en la UI” para no
  atribuir validaciones donde no existen.
- No se incluirán credenciales ni datos reales; solo rutas, líneas, símbolos y explicaciones.
