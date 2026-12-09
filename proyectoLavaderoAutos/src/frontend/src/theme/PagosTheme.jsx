import { createContext, useContext, useMemo, useState } from 'react';
import { ThemeProvider, createGlobalStyle } from 'styled-components';

const lightTheme = {
  mode: 'light',
  appBg: '#7b80e8',
  surface: '#8f8a8a',
  panel: '#2637a2',
  text: '#1f2a66',
  lightText: '#ffffff',
  primary: '#4f9f32',
  danger: '#cc0000',
  accent: '#5cb85c',
};

const darkTheme = {
  mode: 'dark',
  appBg: '#141a33',
  surface: '#2a2f4a',
  panel: '#1b2450',
  text: '#e7e9ff',
  lightText: '#ffffff',
  primary: '#6fbd4b',
  danger: '#ef5350',
  accent: '#77c95a',
};

const ThemeModeContext = createContext(null);

const PagosGlobalStyle = createGlobalStyle`
  body {
    background: ${({ theme }) => theme.appBg};
    color: ${({ theme }) => theme.text};
    transition: background-color 180ms ease, color 180ms ease;
  }
`;

export function PagosThemeProvider({ children }) {
  const [mode, setMode] = useState('light');
  const theme = mode === 'dark' ? darkTheme : lightTheme;

  const value = useMemo(
    () => ({
      mode,
      toggleMode: () => setMode((actual) => (actual === 'light' ? 'dark' : 'light')),
    }),
    [mode],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <PagosGlobalStyle />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode() {
  const context = useContext(ThemeModeContext);

  if (!context) {
    throw new Error('useThemeMode debe usarse dentro de PagosThemeProvider.');
  }

  return context;
}
