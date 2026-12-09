import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(
  __dirname,
  '..',
  '..',
  'documentacion',
  'Documentacion final Lavadero',
  'figuras',
);
const base = 'http://127.0.0.1:5173';

function hoyLocal() {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();

  const shot = async (name) => {
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(outDir, name), fullPage: true });
    console.log(`Captura: ${name}`);
  };

  const api = async (url) => {
    return page.evaluate(async (endpoint) => {
      const response = await fetch(endpoint);
      return response.json();
    }, url);
  };

  await page.goto(`${base}/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('Usuario').fill('admin');
  await page.getByLabel('Contraseña').fill('123456');
  await page.getByRole('button', { name: 'Iniciar Sesion' }).click();
  const loginPopup = page.getByRole('dialog');
  await loginPopup.waitFor();
  await loginPopup.getByRole('button', { name: 'Aceptar' }).click();
  await page.waitForURL('**/home');
  await page.waitForLoadState('networkidle');
  await shot('figura-01.png');

  const clientes = (await api('/api/clientes?buscar=Demo')).data ?? [];
  const clienteUno = clientes.find((cliente) => cliente.apellido === 'Demo Uno');
  const clienteCuatro = clientes.find((cliente) => cliente.apellido === 'Demo Cuatro');

  await page.goto(`${base}/clientes/${clienteUno.codigoPersona}/info`, {
    waitUntil: 'networkidle',
  });
  await shot('figura-02.png');

  await page.goto(`${base}/clientes/nuevo`, { waitUntil: 'networkidle' });
  await page.getByLabel('DNI').fill('30000005');
  await page.getByLabel('Nombre').fill('Cliente');
  await page.getByLabel('Apellido').fill('Captura');
  await page.getByLabel('Celular').fill('300000005');
  await page.getByLabel('e-mail').fill('demo.captura@example.test');
  await page.getByLabel('Tipo Vehiculo').selectOption({ label: 'Automovil' });
  await page.waitForTimeout(300);
  await page.getByLabel('Marca Vehiculo').selectOption({ label: 'Ford' });
  await page.waitForTimeout(300);
  await page.getByLabel('Modelo Vehiculo').selectOption({ label: 'Fiesta' });
  await page.getByLabel('Patente').fill('DE500EE');
  await page.getByRole('button', { name: 'Registrar' }).click();
  const altaPopup = page.getByRole('dialog');
  await altaPopup.waitFor();
  await shot('figura-03.png');
  await altaPopup.getByRole('button', { name: 'Aceptar' }).click();
  await page.waitForURL('**/clientes');

  await page.goto(`${base}/clientes/${clienteCuatro.codigoPersona}/editar`, {
    waitUntil: 'networkidle',
  });
  await page.getByRole('button', { name: 'Registrar' }).click();
  const edicionPopup = page.getByRole('dialog');
  await edicionPopup.waitFor();
  await shot('figura-04.png');
  await edicionPopup.getByRole('button', { name: 'Aceptar' }).click();
  await page.waitForLoadState('networkidle');

  await page.goto(`${base}/clientes/${clienteUno.codigoPersona}/info`, {
    waitUntil: 'networkidle',
  });
  await page.getByTestId('cliente-card').getByRole('button', { name: 'Eliminar' }).click();
  const bloqueoPopup = page.getByRole('dialog');
  await bloqueoPopup.waitFor();
  await shot('figura-05.png');
  await bloqueoPopup.getByRole('button', { name: 'Aceptar' }).click();

  const captura = ((await api('/api/clientes?buscar=30000005')).data ?? [])[0];
  const vehiculosCaptura = (await api(`/api/vehiculos?cliente=${captura.codigoPersona}`)).data ?? [];
  const vehiculoCaptura = vehiculosCaptura[0];

  await page.goto(
    `${base}/clientes/${captura.codigoPersona}/vehiculos/${vehiculoCaptura.codigoVehi}/lavar`,
    { waitUntil: 'networkidle' },
  );
  await page.getByRole('checkbox', { name: 'Auxilio' }).check();
  await page.getByRole('switch', { name: 'Completo' }).click();
  await page.getByLabel('Estado...').selectOption({ label: 'En Espera' });
  await page.getByLabel('Detalles').fill('Lavado de demostracion');
  await page.getByRole('button', { name: 'Registrar Lavado' }).click();
  const lavadoConfirm = page.getByRole('dialog');
  await lavadoConfirm.waitFor();
  await shot('figura-06.png');
  await lavadoConfirm.getByRole('button', { name: 'ACEPTAR' }).click();
  await page.waitForLoadState('networkidle');

  await page.goto(`${base}/lavados`, { waitUntil: 'networkidle' });
  const completado = page.getByRole('button', { name: 'Completado' }).first();
  if (await completado.count()) {
    await completado.click();
    const avancePopup = page.getByRole('dialog');
    await avancePopup.waitFor();
    await shot('figura-07.png');
    await avancePopup.getByRole('button', { name: 'Aceptar' }).click();
    await page.waitForLoadState('networkidle');
  } else {
    await shot('figura-07.png');
  }

  await page.goto(`${base}/lavados`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '+ info' }).first().click();
  const infoPopup = page.getByRole('dialog');
  await infoPopup.waitFor();
  await shot('figura-08.png');
  await infoPopup.getByRole('button', { name: 'Aceptar' }).click();

  const hoy = hoyLocal();
  await page.goto(`${base}/dashboard`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'REGISTRO LAVADOS' }).click();
  await page.getByLabel('Desde...').fill(hoy);
  await page.getByLabel('Hasta...').fill(hoy);
  await page.waitForLoadState('networkidle');
  await shot('figura-09.png');

  await page.getByRole('button', { name: 'REGISTRO CLIENTES' }).click();
  await page.getByLabel('Seleccione...').fill(hoy);
  await page.waitForLoadState('networkidle');
  await shot('figura-10.png');

  await browser.close();
  console.log(`Capturas generadas en ${outDir}`);
}

main().catch((error) => {
  console.error('Error al capturar:', error);
  process.exit(1);
});
