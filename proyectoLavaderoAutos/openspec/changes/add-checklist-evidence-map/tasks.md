# Tasks

## 1. Relevar la evidencia actual

- [x] 1.1 Verificar en el código las rutas, archivos, símbolos y pruebas de los seis requisitos: componentes/estado, rutas, formulario, contexto global, json-server/CRUD y styled-components/tema/animación; registrar las rutas relativas y descartar referencias que ya no existan
- [x] 1.2 Revisar los archivos de prueba citados (`PagosLayout.test.jsx`, `CobrosPage.test.jsx`, `PagosDemoPage.test.jsx`, `PagosDemoFormPage.test.jsx`, `App.test.jsx`, `DashboardPage.test.jsx`) y anotar qué requisito respalda cada uno

## 2. Redactar la matriz de ubicaciones

- [x] 2.1 Crear `src/documentacion/Checklist_Catedra_Ubicaciones.md` con una sección por cada requisito de la cátedra y una tabla de `Requisito`, `Carpeta`, `Archivo/símbolo`, `Evidencia` y `Prueba`; verificar que el archivo exista y contenga las seis secciones
- [x] 2.2 Incluir la aclaración de alcance: evidencia principal en el frontend de Pagos, demo `json-server` separado del cobro real, y Dashboard limitado a estado/acción de cobro; verificar que la aclaración esté presente
- [x] 2.3 Verificar que cada ruta citada exista y que cada símbolo/componente citado se encuentre en el archivo correspondiente; corregir el documento y registrar el resultado

## 3. Verificación final

- [x] 3.1 Ejecutar `openspec validate add-checklist-evidence-map --strict` y confirmar que el documento no introduce cambios de código ni de dependencias; registrar el resultado
- [x] 3.2 Revisar el diff para confirmar que solo se agregó documentación en `src/documentacion/` y los artefactos del cambio, sin modificar código de la aplicación

## Workflow follow-up

- Archivar el cambio después de la revisión del documento.
- Verificar el resultado archivado.
