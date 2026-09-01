
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private darkMode = false;

  constructor() {
    // Load preference on startup
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      this.enableDarkMode();
    }
  }

  toggleTheme() {
    this.darkMode ? this.enableLightMode() : this.enableDarkMode();
  }

  private enableDarkMode() {
    this.darkMode = true;
    document.body.classList.add('dark-theme');
    localStorage.setItem('theme', 'dark');
  }

  private enableLightMode() {
    this.darkMode = false;
    document.body.classList.remove('dark-theme');
    localStorage.setItem('theme', 'light');
  }

  get isDark() { return this.darkMode; }
}