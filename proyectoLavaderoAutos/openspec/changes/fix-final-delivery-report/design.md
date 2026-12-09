# Design

## Context

Ver `proposal.md` - Why. La guía extraída del PDF exige dos archivos obligatorios
(`EquipoXX_Informe.pdf` y `EquipoXX_Codigo.txt`), capturas con acción/resultado/RF, modelo de
datos y prototipos visibles, pruebas con resultado real y commit, instrucciones reproducibles,
versiones, conexión a SQL Server y lista de control. El informe actual tiene tablas de figuras
sin imágenes, rutas en lugar de diagramas, tres TXT, resultados de pruebas desactualizados y
no identifica el commit. Las pruebas de backend usan la base real.

## Goals / Non-Goals

**Goals:**

- Informe con evidencia real: diez capturas, modelo/esquema/prototipos legibles, inventario
  correcto, versiones, commit y lista de control.
- Base de pruebas separada, con preparación/limpieza documentadas y salida real de Jest/Vitest.
- Un solo `EquipoXX_Codigo.txt` con todos los archivos propios y manifiesto de binarios.
- README e instalación completos y coherentes con el alcance real.
- Documento Word editable y exportable a PDF por el usuario.

**Non-Goals:**

- Agregar stock, pagos, gestión de usuarios, auditoría u otras funcionalidades fuera de alcance.
- Cambiar el comportamiento de la aplicación, el esquema, la API o las pantallas.
- Publicar la aplicación en Internet o agregar videos.

## Decisions

### 1. Base de pruebas separada

- Se agrega `DB_NAME_TEST=DataBaseLavaderoTest` a `.env.example` y la configuración usa
  `DB_NAME_TEST` cuando `NODE_ENV === 'test'`; Jest ya establece `NODE_ENV=test`.
- `scripts/testDb.js` prepara la base: lee el script único `DataBaseLavadero.sql`, reemplaza el
  nombre por `DataBaseLavaderoTest` en una copia temporal y lo ejecuta con `sqlcmd` usando la
  configuración del backend. Antes elimina la base de prueba si existe.
- `npm run test:setup` prepara la base; `npm run test:teardown` la elimina. `npm test` puede
  encadenar `pretest`/`posttest` o documentar ambos comandos. La base real `DataBaseLavadero` no
  se modifica.
- Las pruebas de backend y frontend se ejecutan con la base de prueba; se capturan las salidas
  completas en `Pruebas_backend.txt` y `Pruebas_frontend.txt` para el anexo del informe.
- Se audita la matriz RF/CP: todo RF debe tener al menos un CP y una prueba; si falta, se agrega
  la prueba correspondiente.

### 2. Datos ficticios y capturas

- Se usa `DataBaseLavaderoDemo` (misma preparación que la de prueba) con un seed de clientes,
  vehículos y lavados ficticios que cubra los diez recorridos. Nunca se capturan datos reales.
- Se agrega Playwright como dependencia de desarrollo y un script de captura que usa el Edge
  instalado (`channel: 'msedge'`). El script inicia la aplicación con la base demo, recorre los
  diez flujos y guarda `figura-01.png` ... `figura-10.png` en
  `src/documentacion/Documentacion final Lavadero/figuras/`.
- Si Playwright no puede instalarse, se documenta el mismo recorrido para captura manual con los
  datos demo; el informe debe contener las diez imágenes en cualquier caso.
- Las capturas se insertan en la sección 6.6 con pie, acción, resultado y RF. El modelo de datos,
  el esquema y una selección de prototipos se insertan como imágenes en la sección 5.

### 3. Informe

- `informe_fuente.html` sigue siendo la fuente editable. Se actualizan:
  identificación/repositorio/commit, versiones reales, instalación, conexión SQL Server,
  cuenta demo ficticia, sección 6.6 con imágenes, inventario de un solo TXT, sección 7 con
  comandos/salidas reales y base de pruebas, sección 8 con limitaciones/aportes/fuentes/IA y la
  lista de control del anexo.
- Se regenera `EquipoXX_Informe.docx` desde el HTML (Word), verificando que las imágenes y la
  lista de control estén incluidas. Se retira el duplicado `Equipo5_Informe.docx`.
- El usuario exporta el DOCX a PDF con texto seleccionable.

### 4. Un solo archivo de código

- `scripts/buildDeliveryTxt.js` recorre el repositorio y genera `EquipoXX_Codigo.txt` con
  cabecera `PROYECTO/EQUIPO/VERSION/COMMIT`, secciones
  `===== INICIO ARCHIVO: ruta =====` / `===== FIN ARCHIVO: ruta =====`, y todos los archivos
  propios: README, `package.json`, `.env.example`, SQL, backend, frontend, configuración y las
  10 + 21 pruebas.
- Excluye `node_modules`, `dist`, `coverage`, `.git`, `.env`, PDFs, DOCX, imágenes y binarios.
  Los recursos binarios necesarios (assets, modelo, esquema, prototipos) se listan en un
  manifiesto con ruta, función y forma de obtenerlos/reemplazarlos; no se pega su contenido.
- Se eliminan `EquipoXX_Codigo_01/02/03.txt`; el informe declara un solo archivo y el nuevo
  conteo de archivos.

### 5. README e instalación

- README con alcance real (sin stock ni pagos), requisitos, instalación de dependencias,
  configuración de `.env`, alternativas de conexión:
  - instancia nombrada + NTLM: `DB_SERVER=localhost`, `DB_INSTANCE=SQLEXPRESS01`,
    `DB_AUTH_TYPE=ntlm`, credenciales de Windows;
  - TCP/SQL auth: `DB_INSTANCE` vacío, `DB_PORT=1433`, `DB_AUTH_TYPE=default`, usuario y
    contraseña SQL válidos del entorno.
- Comandos separados para backend y frontend, cambio correcto de directorio (`cd ../frontend`
  o rutas desde la raíz), preparación/limpieza de la base de prueba, ejecución de Jest/Vitest,
  nota de acceso a paquetes/caché y advertencia de que los assets binarios están en el
  repositorio y no dentro del TXT.

### 6. Commit y evidencias

- Se commitea el estado final de código, pruebas, README, informe y TXT. El primer commit
  (H1) contiene código/pruebas/informe sin el hash; se obtiene H1, se actualiza el hash en el
  informe y la cabecera del TXT y se crea el commit de documentación H2.
- El informe indica `Repositorio: https://github.com/negroUrrets/LavAutos-oPreto.git`,
  `Commit de código y pruebas: H1` y `Commit de documentación: H2`. El TXT usa H1.

## Risks / Trade-offs

- Playwright/Edge no disponible → instructivo manual y capturas del usuario; el informe no se
  completa sin las diez imágenes.
- Crear/eliminar bases de prueba/demo requiere permisos de SQL Server → documentar y verificar;
  si falla, registrar la limitación en el informe.
- El hash del commit es circular → se explican H1 (código/pruebas) y H2 (documentación).
- El TXT único puede ser grande → se mantiene completo; la guía permite dividir solo si es
  necesario, pero el usuario pidió uno solo.
- Los datos reales de `DataBaseLavadero` no se usan en capturas ni pruebas.

## Migration Plan

Sin migraciones de esquema. Se crean y eliminan `DataBaseLavaderoTest` y
`DataBaseLavaderoDemo`; la base real no se toca. Se regeneran informe, README y TXT; se
commitea y se registran H1/H2.

## Open Questions

Ninguna. Se conservan los marcadores de equipo/integrantes para que el usuario los complete en
Word; si el equipo ya tiene número, se reemplaza `EquipoXX` en ambos nombres.
