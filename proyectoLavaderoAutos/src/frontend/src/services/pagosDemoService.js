import { crearErrorHttp } from '../utils/httpError.js';

const BASE = '/mock/pagosDemo';

async function parse(response, mensaje) {
  if (!response.ok) {
    throw await crearErrorHttp(response, mensaje);
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export async function listPagosDemo() {
  const response = await fetch(BASE);
  return parse(response, 'No se pudo cargar el demo de pagos.');
}

export async function getPagoDemo(id) {
  const response = await fetch(`${BASE}/${encodeURIComponent(id)}`);
  return parse(response, 'No se encontró el registro del demo.');
}

export async function createPagoDemo(pago) {
  const response = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pago),
  });
  return parse(response, 'No se pudo crear el registro del demo.');
}

export async function updatePagoDemo(id, pago) {
  const response = await fetch(`${BASE}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pago),
  });
  return parse(response, 'No se pudo actualizar el registro del demo.');
}

export async function deletePagoDemo(id) {
  const response = await fetch(`${BASE}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return parse(response, 'No se pudo eliminar el registro del demo.');
}
