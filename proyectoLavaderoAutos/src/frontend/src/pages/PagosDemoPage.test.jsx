import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import PagosDemoPage from './PagosDemoPage.jsx';

let registros;
let deleteLlamado;

function respuesta(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
}

function mockFetch(url, options = {}) {
  if (url === '/mock/pagosDemo' && (!options.method || options.method === 'GET')) {
    return respuesta(registros);
  }
  if (url.startsWith('/mock/pagosDemo/') && options.method === 'DELETE') {
    deleteLlamado = url;
    return respuesta({});
  }
  return respuesta([]);
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/pagos/demo']}>
      <Routes>
        <Route path="/pagos/demo" element={<PagosDemoPage />} />
        <Route path="/pagos/demo/nuevo" element={<div>NUEVO DEMO STUB</div>} />
        <Route path="/pagos/demo/1" element={<div>FORM DEMO STUB</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  deleteLlamado = null;
  registros = [
    { id: 1, concepto: 'Registro uno', importe: 1000, formaPago: 'Efectivo' },
    { id: 2, concepto: 'Registro dos', importe: 2000, formaPago: 'Tarjeta' },
  ];
  globalThis.fetch = vi.fn(mockFetch);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PagosDemoPage', () => {
  test('lista los registros del demo con map y key', async () => {
    renderPage();

    expect(await screen.findByText('Registro uno')).toBeInTheDocument();
    expect(screen.getByText('Registro dos')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  test('elimina un registro con confirmacion', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Registro uno');

    await user.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
    const dialogo = screen.getByRole('dialog');
    expect(within(dialogo).getByText(/Seguro que desea eliminar/)).toBeInTheDocument();

    await user.click(within(dialogo).getByRole('button', { name: 'ACEPTAR' }));

    expect(deleteLlamado).toBe('/mock/pagosDemo/1');
  });

  test('el enlace Nuevo abre el formulario', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Registro uno');

    await user.click(screen.getByRole('link', { name: 'Nuevo registro' }));

    expect(await screen.findByText('NUEVO DEMO STUB')).toBeInTheDocument();
  });
});
