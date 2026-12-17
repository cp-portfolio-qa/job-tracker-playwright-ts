import { test, expect } from '../fixtures/baseFixtures';

test.describe('Interface Preferences (i18n & Theme)', { tag: '@regression' }, () => {
    // Restore English after every test so persisted backend language stays clean for other specs
    test.afterEach(async ({ page, topbarPage }) => {
        if (await topbarPage.languageSelect.isVisible()) {
            const currentLang = await topbarPage.languageSelect.inputValue();
            if (currentLang !== 'en') {
                await topbarPage.selectLanguage('en');
                await expect(topbarPage.htmlRoot).toHaveAttribute('lang', 'en');
                await expect(page.getByRole('heading', { name: 'Applications' })).toBeVisible();
            }
        }
    });

    test('should switch interface language between FR, ES, and EN and update UI labels', async ({
        page,
        applicationsPage,
        topbarPage,
    }) => {
        // 1. Switch to French
        await topbarPage.selectLanguage('fr');
        await expect(topbarPage.htmlRoot).toHaveAttribute('lang', 'fr');
        await expect(page.getByRole('button', { name: 'Nouvelle candidature' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Liste', exact: true })).toBeVisible();
        await expect(topbarPage.logoutButton).toHaveText('Déconnexion');
        expect(await topbarPage.getStoredLanguage()).toBe('fr');

        // 2. Switch to Spanish
        await topbarPage.selectLanguage('es');
        await expect(topbarPage.htmlRoot).toHaveAttribute('lang', 'es');
        await expect(page.getByRole('button', { name: 'Nueva postulación' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Lista', exact: true })).toBeVisible();
        await expect(topbarPage.logoutButton).toHaveText('Cerrar sesión');
        expect(await topbarPage.getStoredLanguage()).toBe('es');

        // 3. Switch back to English
        await topbarPage.selectLanguage('en');
        await expect(topbarPage.htmlRoot).toHaveAttribute('lang', 'en');
        await expect(applicationsPage.newApplicationButton).toBeVisible();
        await expect(applicationsPage.listViewButton).toBeVisible();
        await expect(topbarPage.logoutButton).toHaveText('Logout');
        expect(await topbarPage.getStoredLanguage()).toBe('en');
    });

    test('should persist selected interface language across page reload', async ({
        page,
        applicationsPage,
        topbarPage,
    }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();

        await topbarPage.selectLanguage('es');
        await expect(topbarPage.htmlRoot).toHaveAttribute('lang', 'es');
        await expect(page.getByRole('button', { name: 'Nueva postulación' })).toBeVisible();

        await page.reload();

        await expect(topbarPage.htmlRoot).toHaveAttribute('lang', 'es');
        await expect(topbarPage.languageSelect).toHaveValue('es');
        await expect(page.getByRole('button', { name: 'Nueva postulación' })).toBeVisible();
        expect(await topbarPage.getStoredLanguage()).toBe('es');
    });

    test('should toggle between Dark and Light themes and sync localStorage', async ({
        applicationsPage,
        topbarPage,
    }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();

        // Activate Dark theme
        await topbarPage.setTheme('dark');
        await expect(topbarPage.htmlRoot).toHaveAttribute('data-theme', 'dark');
        await expect(topbarPage.themeToggleButton).toHaveAttribute(
            'aria-label',
            /light|clair|claro/i
        );
        expect(await topbarPage.getStoredTheme()).toBe('dark');

        // Activate Light theme
        await topbarPage.setTheme('light');
        await expect(topbarPage.htmlRoot).toHaveAttribute('data-theme', 'light');
        await expect(topbarPage.themeToggleButton).toHaveAttribute(
            'aria-label',
            /dark|sombre|oscuro/i
        );
        expect(await topbarPage.getStoredTheme()).toBe('light');
    });

    test('should persist both Dark and Light theme selections across page reload', async ({
        page,
        applicationsPage,
        topbarPage,
    }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();

        // Verify Dark theme persistence
        await topbarPage.setTheme('dark');
        await expect(topbarPage.htmlRoot).toHaveAttribute('data-theme', 'dark');
        await page.reload();
        await expect(topbarPage.htmlRoot).toHaveAttribute('data-theme', 'dark');
        expect(await topbarPage.getStoredTheme()).toBe('dark');

        // Verify Light theme persistence
        await topbarPage.setTheme('light');
        await expect(topbarPage.htmlRoot).toHaveAttribute('data-theme', 'light');
        await page.reload();
        await expect(topbarPage.htmlRoot).toHaveAttribute('data-theme', 'light');
        expect(await topbarPage.getStoredTheme()).toBe('light');
    });
});