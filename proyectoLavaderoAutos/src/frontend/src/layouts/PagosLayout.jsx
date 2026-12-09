import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import BrandHeader from '../components/BrandHeader.jsx';
import PagosMenu from '../components/pagos/PagosMenu.jsx';
import StyledButton from '../components/pagos/StyledButton.jsx';
import { SessionProvider, useSession } from '../context/SessionContext.jsx';
import { logout } from '../services/authService.js';
import { PagosThemeProvider, useThemeMode } from '../theme/PagosTheme.jsx';

function PagosShell() {
  const { status, isAuthenticated, displayName } = useSession();
  const { mode, toggleMode } = useThemeMode();
  const navigate = useNavigate();

  useEffect(() => {
    if (status === 'ready' && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
    if (status === 'error') {
      navigate('/login', { replace: true });
    }
  }, [status, isAuthenticated, navigate]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center text-lg font-bold text-white">
        Cargando Pagos...
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen p-6">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center gap-4">
        <BrandHeader />
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <PagosMenu />
          <button
            type="button"
            onClick={toggleMode}
            className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold text-white"
          >
            {mode === 'light' ? 'Modo oscuro' : 'Modo claro'}
          </button>
          <span className="text-sm font-bold text-brand-navy">{displayName}</span>
          <StyledButton type="button" $variant="secondary" onClick={handleLogout}>
            Cerrar sesión
          </StyledButton>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-5xl">
        <Outlet />
      </main>
    </div>
  );
}

export default function PagosLayout() {
  return (
    <PagosThemeProvider>
      <SessionProvider>
        <PagosShell />
      </SessionProvider>
    </PagosThemeProvider>
  );
}
