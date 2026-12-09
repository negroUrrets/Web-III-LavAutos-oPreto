# Tasks

## 1. Fuente con referencias

- [x] 1.1 Relevar las líneas exactas y los fragmentos de las cinco reglas en backend y frontend con `Select-String`/`Get-Content` (lavado activo, estados/login, DNI/patentes, alta conjunta, utilerías por lavado) y redactar `src/documentacion/referencias_codigo_fuente.html` con una tabla por regla, capa, archivo, rango de líneas, símbolo y explicación, más el commit `cf464b6`, la fecha y la aclaración de que el frontend solo pre-chequea o muestra algunas reglas; verificar que cada archivo y rango exista y que no se incluyan secretos

## 2. PDF

- [x] 2.1 Generar `src/documentacion/Referencias_Codigo_Reglas_Negocio.pdf` desde el HTML con Microsoft Edge headless (`--headless`, `--print-to-pdf`, `--print-to-pdf-no-header`), usando A4 y saltos de página; verificar que el archivo exista, que el texto sea seleccionable y que las cinco secciones estén presentes
- [x] 2.2 Revisar el PDF y contrastar los rangos de líneas y símbolos con el código actual, corregir el HTML si una referencia no coincide o si una regla no está realmente en el frontend, regenerar el PDF y confirmar que se abre sin credenciales ni datos reales

## 3. Verificación

- [x] 3.1 Ejecutar `openspec validate add-code-rule-references-report --strict` y registrar el resultado

## Workflow follow-up

- Archivar el cambio después de la revisión del documento.
