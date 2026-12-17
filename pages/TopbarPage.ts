import { type Locator, type Page } from '@playwright/test';

export type InterfaceLanguage = 'en' | 'fr' | 'es';
export type ThemeMode = 'light' | 'dark';

export class TopbarPage {
    readonly page: Page;

    // Document root holding lang and data-theme attributes
    readonly htmlRoot: Locator;

    // Shared topbar controls (data-* hooks remain stable across EN/FR/ES translations)
    readonly languageSelect: Locator;
    readonly themeToggleButton: Locator;
    readonly logoutButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.htmlRoot = page.locator('html');
        this.languageSelect = page.locator('select[data-lang-selector="true"]');
        this.themeToggleButton = page.locator('button[data-theme-toggle="true"]');
        this.logoutButton = page.getByRole('button', {
            name: /^(Logout|Déconnexion|Cerrar sesión)$/,
        });
    }

    // Switch interface language using the <select> option value ('en' | 'fr' | 'es')
    async selectLanguage(lang: InterfaceLanguage): Promise<void> {
        await this.languageSelect.selectOption(lang);
    }

    // Read the current data-theme attribute from <html>
    async getCurrentTheme(): Promise<string | null> {
        return this.htmlRoot.getAttribute('data-theme');
    }

    // Toggle theme unconditionally
    async toggleTheme(): Promise<void> {
        await this.themeToggleButton.click();
    }

    // Ensure the requested theme is active regardless of the initial state
    async setTheme(targetTheme: ThemeMode): Promise<void> {
        const currentTheme = await this.getCurrentTheme();
        if (currentTheme !== targetTheme) {
            await this.themeToggleButton.click();
        }
    }

    // Read persisted preferences directly from localStorage
    async getStoredLanguage(): Promise<string | null> {
        return this.page.evaluate(() => localStorage.getItem('job_tracker_lang'));
    }

    async getStoredTheme(): Promise<string | null> {
        return this.page.evaluate(() => localStorage.getItem('jat_theme'));
    }
}