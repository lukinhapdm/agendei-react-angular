import { createContext, useContext } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';

// Chave do localStorage onde a escolha de tema fica salva
export const THEME_STORAGE_KEY = 'agendei-theme';
// Ordem em que o botão de tema alterna os modos
export const THEME_ORDER: ThemeMode[] = ['system', 'light', 'dark'];

export interface ThemeContextValue {
  mode: ThemeMode;
  cycle: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

// Atalho para ler o tema; falha cedo se usado fora do provider
export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme precisa estar dentro de <ThemeProvider>');
  return value;
}
