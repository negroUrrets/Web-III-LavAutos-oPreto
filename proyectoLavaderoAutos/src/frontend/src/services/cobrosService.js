import { crearErrorHttp } from '../utils/httpError.js';

export async function listFormasPago() {
  const response = await fetch('/api/formas-pago', { credentials: 'include' });

  if (!response.ok) {
    throw await crearErrorHttp(response, 'No se pudieron cargar las formas de pago.');
  }

  const body = await response.json();
  return body.data ?? [];
}

export async function createPago(pago) {
  const response = await fetch('/api/pagos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(pago),
  });

  if (!response.ok) {
    throw await crearErrorHttp(response, 'No se pudo registrar el cobro.');
  }

  const body = await response.json();
  return body.data;
}
