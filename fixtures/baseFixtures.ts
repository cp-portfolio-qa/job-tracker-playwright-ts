import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { StatisticsPage } from '../pages/StatisticsPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { TopbarPage } from '../pages/TopbarPage';
import { ApplicationDocumentsPage } from '../pages/ApplicationDocumentsPage';

// Define TypeScript types for all custom Page Object fixtures
type PageFixtures = {
    loginPage: LoginPage;
    applicationsPage: ApplicationsPage;
    settingsPage: SettingsPage;
    statisticsPage: StatisticsPage;
    adminUsersPage: AdminUsersPage;
    topbarPage: TopbarPage;
    applicationDocumentsPage: ApplicationDocumentsPage;
};

// Extend Playwright's base test with our custom dependency-injected Page Objects
export const test = base.extend<PageFixtures>({
    // Navigate to the login screen (used with empty storageState in login.spec.ts)
    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await use(loginPage);
    },

    // Open the workspace using the pre-authenticated standard user storageState
    applicationsPage: async ({ page }, use) => {
        await page.goto('/');
        const applicationsPage = new ApplicationsPage(page);
        await expect(applicationsPage.pageHeading).toBeVisible();
        await use(applicationsPage);
    },

    // Open the workspace using user storageState and navigate to Companies Catalog
    settingsPage: async ({ page }, use) => {
        await page.goto('/');
        const settingsPage = new SettingsPage(page);
        await settingsPage.gotoCompaniesCatalog();
        await use(settingsPage);
    },

    // Open the workspace using user storageState and navigate to Statistics
    statisticsPage: async ({ page }, use) => {
        await page.goto('/');
        const statisticsPage = new StatisticsPage(page);
        await statisticsPage.goto();
        await use(statisticsPage);
    },

    // Open the Admin dashboard using the pre-authenticated administrator storageState
    adminUsersPage: async ({ page }, use) => {
        await page.goto('/');
        const adminUsersPage = new AdminUsersPage(page);
        await expect(adminUsersPage.pageHeading).toBeVisible();
        await use(adminUsersPage);
    },

    // Shared topbar controls (language, theme, logout) bound to the current page without re-navigating
    topbarPage: async ({ page }, use) => {
        const topbarPage = new TopbarPage(page);
        await use(topbarPage);
    },

    // Documents tab controls inside the Application Details modal
    applicationDocumentsPage: async ({ page }, use) => {
        const applicationDocumentsPage = new ApplicationDocumentsPage(page);
        await use(applicationDocumentsPage);
    },
});

// Re-export expect so test files only need a single import from baseFixtures
export { expect };