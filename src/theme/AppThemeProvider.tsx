import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { createAppTheme, themeNames, type ThemeName } from './themes';
import { ThemeModeContext } from './ThemeModeContext';

const STORAGE_KEY = 'react-sandbox.theme';

const readStoredTheme = (): ThemeName => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && (themeNames as string[]).includes(stored)) return stored as ThemeName;
  } catch {
    // localStorage unavailable (e.g. privacy mode) — fall back to default
  }
  return 'original';
};

export const AppThemeProvider = ({ children }: { children: ReactNode }) => {
  const [themeName, setThemeName] = useState<ThemeName>(readStoredTheme);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, themeName);
    } catch {
      // ignore persistence failures
    }
  }, [themeName]);

  const theme = useMemo(() => createAppTheme(themeName), [themeName]);
  const value = useMemo(() => ({ themeName, setThemeName }), [themeName]);

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
};
