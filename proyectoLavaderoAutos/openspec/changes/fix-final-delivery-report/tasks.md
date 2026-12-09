# Tasks

## 1. Base de pruebas y evidencia

- [x] 1.1 Agregar `DB_NAME_TEST=DataBaseLavaderoTest` a `src/backend/.env.example`, hacer que `src/backend/config/index.js` use esa base cuando `NODE_ENV === 'test'` y crear `src/backend/scripts/testDb.js` con preparación/limpieza mediante el script único y `sqlcmd`; verificar `npm run test:setup`, que las pruebas usen `DataBaseLavaderoTest` y que `DataBaseLavadero` no se modifique
- [x] 1.2 Ejecutar `npm test` en `src/backend` y `src/frontend` contra la base de prueba, guardar las salidas completas en `Pruebas_backend.txt` y `Pruebas_frontend.txt` dentro de `Documentacion final Lavadero`, verificar los 10 archivos de pruebas de backend y los 21 de frontend, y auditar la matriz RF/CP; agregar las pruebas faltantes y registrar los conteos reales

## 2. Datos ficticios y capturas

- [x] 2.1 Crear la preparación/limpieza de `DataBaseLavaderoDemo` y un seed de datos ficticios (clientes, vehículos y lavados) que cubra los diez recorridos; verificar que la demo no contenga datos reales y que se pueda recrear desde cero
- [x] 2.2 Agregar Playwright como dependencia de desarrollo y un script de captura con el Edge instalado (`channel: 'msedge'`) que recorra los diez flujos sobre la base demo y guarde `figura-01.png` a `figura-10.png` en `Documentacion final Lavadero/figuras/`; si no se puede instalar Playwright, documentar el mismo recorrido para captura manual y verificar que existan las diez imágenes

## 3. Informe

- [x] 3.1 Actualizar `src/documentacion/Documentacion final Lavadero/informe_fuente.html`: identificación y repositorio/commit, versiones reales (Node 24.19.0, npm 12.0.2, SQL Server 2025 17.0.1000.7), instalación y alternativas de conexión (instancia nombrada + NTLM vs TCP/SQL auth), cuenta demo, sección 6.6 con las diez imágenes y sus pies (acción/resultado/RF), modelo de datos/esquema/prototipos insertados, sección 6.7 con un solo TXT y su inventario, sección 7 con comandos/salidas reales y base de pruebas, sección 8 con limitaciones/aportes/fuentes/IA y la lista de control del anexo
- [x] 3.2 Regenerar `EquipoXX_Informe.docx` desde el HTML actualizado, verificar que las diez figuras, el modelo/esquema/prototipos y la lista de control estén visibles, y retirar el duplicado `Equipo5_Informe.docx`; verificar que el DOCX se abra y que el usuario pueda exportarlo a PDF con texto seleccionable

## 4. README y código

- [x] 4.1 Reescribir `README.md` con alcance real (sin stock ni pagos), requisitos, instalación de dependencias, configuración de `.env`, alternativa de instancia nombrada + NTLM y de TCP/SQL auth, preparación/limpieza de la base de prueba, comandos de test por carpeta, cambio correcto de directorio, nota de acceso a paquetes/caché y advertencia sobre los assets binarios
- [x] 4.2 Crear `scripts/buildDeliveryTxt.js` y generar un único `EquipoXX_Codigo.txt` con cabecera `PROYECTO/EQUIPO/VERSION/COMMIT`, todos los archivos propios (incluidos README, configuración, SQL y las 10 + 21 pruebas) y un manifiesto de assets/modelo/esquema/prototipos; eliminar `EquipoXX_Codigo_01/02/03.txt` y verificar el conteo final

## 5. Commit y verificación

- [x] 5.1 Commitear el estado final, registrar el hash H1 en el informe y en la cabecera del TXT, y crear el commit de documentación H2; verificar el repositorio `https://github.com/negroUrrets/LavAutos-oPreto.git`, que no haya secretos ni `.env` versionados y que la entrega quede en dos archivos
- [x] 5.2 Verificar el TXT único (10/21 pruebas, README, SQL, configuración y manifiesto), el informe con las diez figuras y la lista de control, correr las suites contra la base de prueba y ejecutar `openspec validate fix-final-delivery-report --strict`

## Workflow follow-up

- Archivar el cambio después de la revisión del proyecto y verificar el resultado.
