import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import CobrosPage from './CobrosPage.jsx';

const FORMAS = [
  { codigoFormaPago: 1, formaPago: 'Efectivo' },
  { codigoFormaPago: 2, formaPago: 'Transferencia' },
];

let lavado;
let pagoCreado;
let postStatus;
let postError;

function respuesta(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve({ data }),
  });
}

function mockFetch(url, options = {}) {
  if (url === '/api/lavados/12') {
    return respuesta(lavado);
  }
  if (url === '/api/formas-pago') {
    return respuesta(FORMAS);
  }
  if (url === '/api/pagos' && options.method === 'POST') {
    pagoCreado = JSON.parse(options.body);
    if (postError) {
      return Promise.resolve({
        ok: false,
        status: postStatus,
        json: () => Promise.resolve({ error: { message: postError } }),
      });
    }
    return respuesta({ codigoPago: 1, ...pagoCreado }, 201);
  }
  return respuesta([]);
}

function renderPage(initial = '/cobros/12', state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: initial, state }]}>
      <Routes>
        <Route path="/cobros/:codigoLavado" element={<CobrosPage />} />
        <Route path="/dashboard" element={<div>DASHBOARD STUB</div>} />
        <Route path="/login" element={<div>LOGIN STUB</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  postError = '';
  postStatus = 409;
  pagoCreado = null;
  lavado = {
    codigoLavado: 12,
    categoria: {
      descripcionLavado: 'Completo',
      precioCategoria: { precioCategoriaLavado: '30000' },
    },
    vehiculo: { patenteVehi: 'AB-123-CD' },
    pago: null,
  };
  globalThis.fetch = vi.fn(mockFetch);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CobrosPage', () => {
  test('muestra los datos del lavado, el precio y el combobox', async () => {
    renderPage();

    expect(await screen.findByLabelText('N° Lavado')).toHaveValue('12');
    expect(screen.getByLabelText('Patente')).toHaveValue('AB-123-CD');
    expect(screen.getByLabelText('Lavado')).toHaveValue('Completo');
    expect(screen.getByLabelText('Precio').value).toContain('30');
    expect(screen.getByLabelText('Forma Pago')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'COBRAR' })).toBeInTheDocument();
  });

  test('sin forma de pago no abre la confirmacion ni registra el cobro', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByLabelText('N° Lavado');

    await user.click(screen.getByRole('button', { name: 'COBRAR' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Seleccione una forma de pago.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(pagoCreado).toBeNull();
  });

  test('cancelar la confirmacion no registra el cobro', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByLabelText('N° Lavado');

    await user.selectOptions(screen.getByLabelText('Forma Pago'), '1');
    await user.click(screen.getByRole('button', { name: 'COBRAR' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Seguro que desea registrar el cobro?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'CANCELAR' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(pagoCreado).toBeNull();
  });

  test('confirmar registra el pago y vuelve al Dashboard de origen', async () => {
    const user = userEvent.setup();
    renderPage('/cobros/12', { from: '/dashboard?modo=lavados&desde=2026-01-01' });
    await screen.findByLabelText('N° Lavado');

    await user.selectOptions(screen.getByLabelText('Forma Pago'), '1');
    await user.click(screen.getByRole('button', { name: 'COBRAR' }));

    const dialogo = screen.getByRole('dialog');
    await user.click(within(dialogo).getByRole('button', { name: 'ACEPTAR' }));

    expect(await screen.findByText('DASHBOARD STUB')).toBeInTheDocument();
    expect(pagoCreado).toEqual({ codigoLavado: 12, codigoFormaPago: '1' });
  });

  test('muestra PAGADO y no permite un segundo cobro', async () => {
    lavado.pago = { codigoPago: 7, codigoFormaPago: 1, formaPago: { formaPago: 'Efectivo' } };
    renderPage();

    expect(await screen.findByText('PAGADO')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'COBRAR' })).not.toBeInTheDocument();
  });

  test('muestra el error de la API al fallar el cobro', async () => {
    postError = 'El lavado ya tiene un pago registrado.';
    const user = userEvent.setup();
    renderPage();
    await screen.findByLabelText('N° Lavado');

    await user.selectOptions(screen.getByLabelText('Forma Pago'), '1');
    await user.click(screen.getByRole('button', { name: 'COBRAR' }));
    await user.click(screen.getByRole('button', { name: 'ACEPTAR' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El lavado ya tiene un pago registrado.',
    );
    expect(screen.getByLabelText('N° Lavado')).toHaveValue('12');
  });

  test('Volver regresa al origen del Dashboard', async () => {
    const user = userEvent.setup();
    renderPage('/cobros/12', { from: '/dashboard?modo=lavados' });
    await screen.findByLabelText('N° Lavado');

    await user.click(screen.getByRole('button', { name: '← Volver' }));

    expect(await screen.findByText('DASHBOARD STUB')).toBeInTheDocument();
  });

  test('lavado inexistente muestra error y permite volver', async () => {
    lavado = null;
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se encontró el lavado seleccionado.',
    );
    expect(screen.getByRole('button', { name: '← Volver' })).toBeInTheDocument();
  });
});
