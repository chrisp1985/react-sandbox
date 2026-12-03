import { createContext, useContext } from 'react';
import type { ThemeName } from './themes';

export interface ThemeModeContextValue {
  themeName: ThemeName;
  setThemeName: (name: ThemeName) => void;
}

export const ThemeModeContext = createContext<ThemeModeContextValue | null>(null);

export const useThemeMode = (): ThemeModeContextValue => {
  const ctx = useContext(ThemeModeContext);
  if (!ctx) throw new Error('useThemeMode must be used within AppThemeProvider');
  return ctx;
};
