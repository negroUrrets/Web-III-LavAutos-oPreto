import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { fetchSessionData } from '../services/authService.js';

const SessionContext = createContext(null);

const initialState = { status: 'loading', user: null, error: null };

function sessionReducer(state, action) {
  switch (action.type) {
    case 'loaded':
      return { status: 'ready', user: action.payload, error: null };
    case 'error':
      return { status: 'error', user: null, error: action.payload };
    case 'loggedOut':
      return { status: 'ready', user: null, error: null };
    default:
      return state;
  }
}

export function SessionProvider({ children }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  useEffect(() => {
    let active = true;

    fetchSessionData()
      .then((user) => {
        if (active) {
          dispatch({ type: 'loaded', payload: user });
        }
      })
      .catch((error) => {
        if (active) {
          dispatch({ type: 'error', payload: error.message });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      isAuthenticated: Boolean(state.user),
      displayName: state.user?.nombreUsuario ?? 'Invitado',
      codigoLogin: state.user?.codigoLogin ?? null,
    }),
    [state],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error('useSession debe usarse dentro de SessionProvider.');
  }

  return context;
}
