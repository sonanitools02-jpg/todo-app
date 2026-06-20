import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'todo-app-theme';

/**
 * ThemeService — manages dark/light theme preference.
 * Persists to localStorage so the choice survives browser restarts.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  // Read initial theme from localStorage (default: dark)
  private readonly _theme = signal<Theme>(this.readStoredTheme());
  readonly theme = this._theme.asReadonly();
  readonly isDark = signal<boolean>(this._theme() === 'dark');

  constructor() {
    // Apply theme to <html> immediately on load
    this.applyTheme(this._theme());

    // Whenever theme changes, persist + re-apply
    effect(() => {
      const current = this._theme();
      localStorage.setItem(STORAGE_KEY, current);
      this.applyTheme(current);
      this.isDark.set(current === 'dark');
    });
  }

  toggle(): void {
    this._theme.set(this._theme() === 'dark' ? 'light' : 'dark');
  }

  setTheme(theme: Theme): void {
    this._theme.set(theme);
  }

  private readStoredTheme(): Theme {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' ? 'light' : 'dark';
  }

  private applyTheme(theme: Theme): void {
    const html = document.documentElement;
    html.setAttribute('data-theme', theme);
  }
}
