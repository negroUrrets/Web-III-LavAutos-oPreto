# Proposal

## Why

La entrega final recibida tiene cuatro problemas de evidencia y reproducibilidad: el informe
enumera diez figuras pero no incluye las capturas; muestra rutas del modelo de datos y los
prototipos en lugar de imágenes legibles; declara tres TXT y 131 archivos cuando la guía pide
un solo `EquipoXX_Codigo.txt`; y no identifica el commit de entrega. Además, el README todavía
menciona stock y pagos, no explica la instalación ni las pruebas, y el informe declara 77/194
pruebas cuando la versión actual tiene 109/204 (10 archivos de backend y 21 de frontend). Las
pruebas de backend usan la base real, no una base de pruebas separada.

La guía exige: dos archivos obligatorios (informe y código), capturas con acción/resultado/RF,
modelo de datos y prototipos visibles, pruebas con resultado real y commit, instrucciones
reproducibles, versiones y conexión a SQL Server, y la lista de control del anexo.

## What Changes

- **Informe**: incorporar las diez capturas reales de los recorridos principales (login, clientes,
  alta conjunta, edición, baja bloqueada, lavado, avance de estados, `+info`, dashboard de
  entregados y clientes que no vuelven), con pie, acción, resultado y RF. Insertar el modelo de
  datos, el esquema y una selección legible de prototipos. Actualizar identificación y
  repositorio/commit, versiones reales (Node 24.19.0, npm 12.0.2, SQL Server 2025
  17.0.1000.7), instalación, alternativas de conexión, pruebas, inventario del TXT, limitaciones,
  aportes, fuentes, uso de IA y la lista de control anunciada en el índice.
- **Base de pruebas separada**: crear `DataBaseLavaderoTest` a partir del script único,
  configurar `NODE_ENV=test` para usarla, agregar comandos de preparación/limpieza y ejecutar
  allí Jest y Vitest. La base real `DataBaseLavadero` no se toca. Adjuntar la salida real de
  ambas suites, los comandos y el commit.
- **Datos de demostración ficticios**: usar una base demo (o la de pruebas) con clientes,
  vehículos y lavados ficticios para las capturas; no exponer datos reales.
- **Un solo TXT**: generar `EquipoXX_Codigo.txt` con cabecera `PROYECTO/EQUIPO/VERSION/COMMIT`,
  todos los archivos fuente, configuración de ejemplo, dependencias, SQL y pruebas, y un
  manifiesto de recursos binarios (`src/frontend/src/assets/auto.png`, `burbujas.png`,
  `usuario.png`, modelo/esquema y prototipos), sin pegar binarios. Eliminar las tres partes
  anteriores.
- **README e instalación**: quitar stock y pagos del alcance; agregar instalación de
  dependencias, versiones efectivas, alternativas de conexión (instancia nombrada + NTLM vs
  TCP/SQL auth), base de pruebas, comandos de test por carpeta, cambio correcto de directorio,
  dependencia de acceso a paquetes/caché y nota de assets.
- **Evidencia y commit**: commit final de entrega; registrar el hash del commit de código y
  pruebas en el informe y en la cabecera del TXT. El repositorio es
  `https://github.com/negroUrrets/LavAutos-oPreto.git`.
- **Documento editable**: mantener `informe_fuente.html` como fuente y regenerar
  `EquipoXX_Informe.docx` con las imágenes; el usuario lo exporta a PDF.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. El cambio es de documentación, evidencia y herramientas de prueba; no altera el
comportamiento observable del sistema. Se declara `skip_specs: true` en `.openspec.yaml`.

## Impact

- Documentación: `informe_fuente.html`, `EquipoXX_Informe.docx`, figuras y anexos; se retira el
  duplicado `Equipo5_Informe.docx`.
- Pruebas: configuración de base de pruebas, scripts de preparación/limpieza, salidas de Jest
  y Vitest; no se modifica lógica de aplicación.
- README raíz y comandos de instalación/ejecución.
- Entrega: `EquipoXX_Codigo.txt` único generado desde el repositorio; manifiesto de assets.
- Sin cambios de esquema, API ni pantallas.

## Risks and Open Decisions

- Las capturas requieren datos ficticios y la aplicación en ejecución; se usará
  `DataBaseLavaderoDemo` (o la base de pruebas) y captura con Playwright sobre el Edge
  instalado, con un instructivo manual de respaldo si no se puede instalar la dependencia.
- La base de prueba debe crearse y limpiarse con permisos de SQL Server; se documentará el
  comando y se verificará que la base real no cambie.
- El hash del commit se conoce después de commitear: se registrará el commit de código/pruebas
  y luego el commit de documentación que actualiza ese hash; el informe explicará ambos.
- Se conservan los marcadores `[EquipoXX]`, integrantes y comisión para que el usuario los
  complete en Word, según su flujo de edición; los nombres de archivo usan `EquipoXX`.
- Agregar Playwright como dependencia de desarrollo está justificado por la evidencia visual;
  si el entorno no permite instalarlo, se usará el Edge instalado con el instructivo manual.
