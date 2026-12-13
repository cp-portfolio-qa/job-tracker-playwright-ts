import { test as base, expect } from '@playwright/test';
import { signInAsAdmin, signInAsUser } from '../helpers/auth';
import { LoginPage } from '../pages/LoginPage';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { StatisticsPage } from '../pages/StatisticsPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';

// Define TypeScript types for all custom Page Object fixtures
type PageFixtures = {
    loginPage: LoginPage;
    applicationsPage: ApplicationsPage;
    settingsPage: SettingsPage;
    statisticsPage: StatisticsPage;
    adminUsersPage: AdminUsersPage;
};

// Extend Playwright's base test with our custom dependency-injected Page Objects
export const test = base.extend<PageFixtures>({
    // Navigate to the login screen and provide a ready-to-use LoginPage instance
    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await use(loginPage);
    },

    // Authenticate as a standard user and provide an ApplicationsPage instance
    applicationsPage: async ({ page }, use) => {
        await signInAsUser(page);
        const applicationsPage = new ApplicationsPage(page);
        await use(applicationsPage);
    },

    // Authenticate as a standard user, navigate to Companies Catalog, and provide SettingsPage
    settingsPage: async ({ page }, use) => {
        await signInAsUser(page);
        const settingsPage = new SettingsPage(page);
        await settingsPage.gotoCompaniesCatalog();
        await use(settingsPage);
    },

    // Authenticate as a standard user, navigate to Statistics, and provide StatisticsPage
    statisticsPage: async ({ page }, use) => {
        await signInAsUser(page);
        const statisticsPage = new StatisticsPage(page);
        await statisticsPage.goto();
        await use(statisticsPage);
    },

    // Authenticate as an administrator and provide an AdminUsersPage instance
    adminUsersPage: async ({ page }, use) => {
        await signInAsAdmin(page);
        const adminUsersPage = new AdminUsersPage(page);
        await use(adminUsersPage);
    },
});

// Re-export expect so test files only need a single import from baseFixtures
export { expect };