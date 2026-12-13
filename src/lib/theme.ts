import { useEffect } from 'react';
import type { Settings } from './models';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');
export const isDark = (theme: Settings['theme']) => theme === 'dark' || (theme === 'system' && media().matches);

/** Keeps <html class="dark"> in sync with the setting (and the OS when set to system). */
export function useApplyTheme(theme: Settings['theme']) {
  useEffect(() => {
    const apply = () => document.documentElement.classList.toggle('dark', isDark(theme));
    apply();
    const m = media();
    m.addEventListener('change', apply);
    return () => m.removeEventListener('change', apply);
  }, [theme]);
}
