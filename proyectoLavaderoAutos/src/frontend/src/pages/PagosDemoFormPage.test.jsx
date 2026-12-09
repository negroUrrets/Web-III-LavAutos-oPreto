import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import PagosDemoFormPage from './PagosDemoFormPage.jsx';

let creado;
let actualizado;

function respuesta(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
}

function mockFetch(url, options = {}) {
  if (url === '/mock/pagosDemo/1' && (!options.method || options.method === 'GET')) {
    return respuesta({ id: 1, concepto: 'Registro uno', importe: 1000, formaPago: 'Efectivo' });
  }
  if (url === '/mock/pagosDemo' && options.method === 'POST') {
    creado = JSON.parse(options.body);
    return respuesta({ id: 3, ...creado }, 201);
  }
  if (url === '/mock/pagosDemo/1' && options.method === 'PUT') {
    actualizado = JSON.parse(options.body);
    return respuesta(actualizado);
  }
  return respuesta({});
}

function renderPage(initial) {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route path="/pagos/demo" element={<div>DEMO LIST STUB</div>} />
        <Route path="/pagos/demo/nuevo" element={<PagosDemoFormPage />} />
        <Route path="/pagos/demo/:id" element={<PagosDemoFormPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  creado = null;
  actualizado = null;
  globalThis.fetch = vi.fn(mockFetch);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PagosDemoFormPage', () => {
  test('crea un registro válido y vuelve al listado', async () => {
    const user = userEvent.setup();
    renderPage('/pagos/demo/nuevo');

    await user.type(screen.getByLabelText('Concepto'), 'Nuevo demo');
    await user.type(screen.getByLabelText('Importe'), '1234');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('DEMO LIST STUB')).toBeInTheDocument();
    expect(creado).toEqual({ concepto: 'Nuevo demo', importe: 1234, formaPago: 'Efectivo' });
  });

  test('edita un registro cargado por :id', async () => {
    const user = userEvent.setup();
    renderPage('/pagos/demo/1');

    const concepto = await screen.findByLabelText('Concepto');
    expect(concepto).toHaveValue('Registro uno');
    await user.clear(concepto);
    await user.type(concepto, 'Registro editado');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('DEMO LIST STUB')).toBeInTheDocument();
    expect(actualizado).toMatchObject({ id: 1, concepto: 'Registro editado', importe: 1000 });
  });

  test('valida concepto e importe antes de guardar', async () => {
    const user = userEvent.setup();
    renderPage('/pagos/demo/nuevo');

    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('El concepto es obligatorio.');
    expect(creado).toBeNull();
  });
});
