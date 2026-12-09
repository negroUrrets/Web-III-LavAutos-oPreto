# LavAutos oPreto

Sistema de gestión de lavadero de vehículos: clientes, vehículos y lavados. Incluye inicio y
cierre de sesión con una cuenta administradora, gestión de clientes y vehículos, registro y
seguimiento de lavados, bloqueo por lavado activo, dashboard de consultas, cobro de lavados
entregados y un demo aislado para la checklist de frontend.

Quedan **fuera de alcance**: stock, gestión de usuarios, auditoría funcional, paginación,
exportaciones, reportes gráficos y anulación o edición de pagos.

- Repositorio: https://github.com/negroUrrets/LavAutos-oPreto.git
- Versiones verificadas: Node.js 24.19.0, npm 12.0.2, Microsoft SQL Server 2025
  (17.0.1000.7), React 19, Vite 6, Express 4, Sequelize 6.
- La instalación de dependencias requiere acceso a los paquetes npm o una caché preparada;
  una vez instaladas, la aplicación funciona localmente.

## 1. Requisitos

- Node.js y npm (versiones indicadas arriba).
- Microsoft SQL Server accesible, con permisos para crear la base o usar una existente.
- Navegador actualizado.
- Para las capturas del informe: Microsoft Edge y Playwright (dependencia de desarrollo del
  frontend). No son necesarios para usar la aplicación.

## 2. Base de datos

El script único es `src/databaseLavadero/script db/DataBaseLavadero.sql`. Crea el esquema,
las restricciones, los catálogos iniciales y las tablas de cobro (`Pago`, `FormaPago`,
`PrecioCategoriaLavado`). Es idempotente y no elimina datos existentes.

Precios iniciales de categorías: `Basico` 20.000, `Completo` 30.000 y `Premium` 40.000.
Formas de pago iniciales: `Efectivo`, `Transferencia` y `Tarjeta`. Un lavado puede tener como
máximo un pago.

Con `sqlcmd` (NTLM):

```powershell
sqlcmd -S localhost\SQLEXPRESS01 -E -C -I -f 65001 -i "src\databaseLavadero\script db\DataBaseLavadero.sql"
```

También se puede abrir el archivo en SQL Server Management Studio y ejecutarlo. La migración
agrega las tablas y la columna de precio; si encuentra una categoría sin precio asignable,
aborta sin eliminar datos.

## 3. Configuración del backend

Copiar `src/backend/.env.example` a `src/backend/.env` y completar los valores del entorno.
No versionar `.env`.

### Alternativa A: instancia nombrada + autenticación NTLM

```env
DB_SERVER=localhost
DB_INSTANCE=SQLEXPRESS01
DB_PORT=
DB_AUTH_TYPE=ntlm
DB_DOMAIN=TU_DOMINIO_O_EQUIPO
DB_USER=TU_USUARIO_WINDOWS
DB_PASSWORD=TU_CONTRASENA_WINDOWS
DB_NAME=DataBaseLavadero
DB_NAME_TEST=DataBaseLavaderoTest
```

### Alternativa B: TCP + autenticación SQL

```env
DB_SERVER=localhost
DB_INSTANCE=
DB_PORT=1433
DB_AUTH_TYPE=default
DB_USER=TU_USUARIO_SQL
DB_PASSWORD=TU_CONTRASENA_SQL
DB_NAME=DataBaseLavadero
DB_NAME_TEST=DataBaseLavaderoTest
```

Las credenciales deben ser válidas para el entorno de quien instala; los datos de demostración
son ficticios. `SESSION_SECRET` debe ser un valor largo y propio. La cuenta demo es
`admin` / `123456` (se crea si no existe; cambiarla en un entorno real).

## 4. Instalación y ejecución

Desde la raíz del repositorio:

```powershell
cd src/backend
npm install
npm start
```

Inicio correcto: `Backend escuchando en el puerto 3000`.

En otra terminal:

```powershell
cd src/frontend
npm install
npm run dev
```

Abrir http://localhost:5173. Vite redirige `/api` a `http://localhost:3000` y `/mock` al
servidor de demostración de Pagos.

## 5. Cobros

- `GET /api/formas-pago`: catálogo de formas de pago (requiere sesión).
- `POST /api/pagos`: registra `codigoLavado` y `codigoFormaPago` para un lavado `Entregado`.
  La fecha `fechaCobroLavado` la genera el backend. Un segundo pago del mismo lavado responde
  `409`.
- El Dashboard muestra `IMPAGO` y el botón `COBRAR` para los lavados entregados sin pago;
  `COBRAR` abre `/cobros/:codigoLavado` conservando la búsqueda.
- La pantalla Cobros muestra número de lavado, patente, categoría, forma de pago y precio;
  al confirmar `Seguro que desea registrar el cobro?` registra el pago y vuelve al Dashboard
  de origen para mostrar `PAGADO`.
- `GET /api/lavados` y `GET /api/lavados/:id` incluyen `pago` (o `null`) y el precio de la
  categoría.

## 6. Demo de Pagos con json-server

El demo de la checklist está separado del cobro real. Usa `json-server` y datos ficticios en
`src/frontend/db.json`; no usa SQL Server ni `/api/pagos`.

```powershell
cd src/frontend
npm run mock
```

En otra terminal, con el frontend iniciado:

```powershell
cd src/frontend
npm run dev
```

Abrir http://localhost:5173/pagos/demo. El CRUD usa `/mock/pagosDemo`, que Vite redirige a
`http://localhost:3001/pagosDemo`. Para detener el servidor de demo, cerrar el proceso de
`npm run mock`.

El frontend de Pagos usa `styled-components`, sesión global con `useReducer`, layout con menú y
`Outlet`, tema claro/oscuro, ruta paramétrica y página 404. El Dashboard conserva su diseño y
solo incorpora el estado y la acción de cobro.

## 7. Pruebas

Las pruebas de backend usan una base separada `DataBaseLavaderoTest` (configurada con
`DB_NAME_TEST` y `NODE_ENV=test`). La base real no se modifica.

```powershell
cd src/backend
npm run test:setup
npm test
npm run test:teardown
```

`npm test` ejecuta `pretest` y vuelve a preparar la base de prueba. Salidas de referencia:
`11 suites / 118 pruebas` en backend y `25 archivos / 226 pruebas` en frontend.

Frontend:

```powershell
cd src/frontend
npm test
npm run lint
npm run build
```

Las pruebas de backend requieren SQL Server y `sqlcmd` en PATH. Si no están disponibles, no se
pueden ejecutar; el informe debe registrar esa limitación.

## 8. Datos demo y capturas

Las capturas del informe se generan con una base demo ficticia, sin datos reales:

```powershell
cd src/backend
npm run demo:setup
npm run demo:seed
$env:DB_NAME = "DataBaseLavaderoDemo"
npm start
```

En otra terminal, con el frontend iniciado:

```powershell
cd src/frontend
npm run capture:screenshots
```

El script usa Playwright con Microsoft Edge y guarda `figura-01.png` a `figura-10.png` en
`src/documentacion/Documentacion final Lavadero/figuras/`. Al terminar:

```powershell
cd src/backend
Remove-Item Env:DB_NAME
npm run demo:teardown
```

## 9. Recursos binarios

Las páginas importan `src/frontend/src/assets/auto.png`, `burbujas.png` y `usuario.png`.
Estos archivos están incluidos en el repositorio y son necesarios para ejecutar el frontend; no
se pegan dentro del TXT de código. El TXT incluye un manifiesto con su ruta, función y forma de
obtenerlos. Lo mismo aplica al modelo de datos, esquema, prototipos y capturas del informe.

## 10. Estructura

```text
src/
├── backend/                  API Express + Sequelize + SQL Server
├── frontend/                 React + Vite + Tailwind + styled-components
├── databaseLavadero/script db/  Script SQL único
└── documentacion/            Prototipos, modelo, esquema e informe de entrega
```
