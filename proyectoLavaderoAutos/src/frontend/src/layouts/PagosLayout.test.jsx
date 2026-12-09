import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import PagosLayout from './PagosLayout.jsx';

let sessionOk = true;
let logoutLlamado = false;

function mockFetch(url) {
  if (url === '/api/auth/session') {
    return Promise.resolve({
      ok: sessionOk,
      status: sessionOk ? 200 : 401,
      json: () =>
        Promise.resolve({
          data: sessionOk
            ? { codigoLogin: 1, nombreUsuario: 'ADMIN', codigoUsuario: 1 }
            : null,
        }),
    });
  }
  if (url === '/api/auth/logout') {
    logoutLlamado = true;
    return Promise.resolve({ ok: true, status: 204 });
  }
  return Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({ data: [] }),
  });
}

function renderLayout(initial = '/pagos/demo') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route path="/login" element={<div>LOGIN STUB</div>} />
        <Route path="/pagos" element={<PagosLayout />}>
          <Route path="demo" element={<div>DEMO CONTENT</div>} />
        </Route>
        <Route path="/dashboard" element={<div>DASHBOARD STUB</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  sessionOk = true;
  logoutLlamado = false;
  globalThis.fetch = vi.fn(mockFetch);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PagosLayout', () => {
  test('muestra menu, usuario y contenido del Outlet con sesion válida', async () => {
    renderLayout();

    expect(await screen.findByText('DEMO CONTENT')).toBeInTheDocument();
    expect(screen.getByLabelText('Menu de Pagos')).toBeInTheDocument();
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Modo oscuro' })).toBeInTheDocument();
  });

  test('cambia el tema de Pagos', async () => {
    const user = userEvent.setup();
    renderLayout();
    await screen.findByText('DEMO CONTENT');

    await user.click(screen.getByRole('button', { name: 'Modo oscuro' }));

    expect(screen.getByRole('button', { name: 'Modo claro' })).toBeInTheDocument();
  });

  test('cierra sesion y vuelve al login', async () => {
    const user = userEvent.setup();
    renderLayout();
    await screen.findByText('DEMO CONTENT');

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(await screen.findByText('LOGIN STUB')).toBeInTheDocument();
    expect(logoutLlamado).toBe(true);
  });

  test('sin sesion redirige al login', async () => {
    sessionOk = false;
    renderLayout();

    expect(await screen.findByText('LOGIN STUB')).toBeInTheDocument();
  });
});
