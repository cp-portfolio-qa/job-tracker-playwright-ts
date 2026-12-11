import { test, expect } from '@playwright/test';
import { signInAsUser } from '../helpers/auth';
import { SettingsPage } from '../pages/SettingsPage';

test.describe('Settings - Companies Catalog', () => {
    let settingsPage: SettingsPage;

    test.beforeEach(async ({ page }) => {
        await signInAsUser(page);
        settingsPage = new SettingsPage(page);
        await settingsPage.gotoCompaniesCatalog();
    });

    test('should allow a user to add a new company and see it in the catalog', async () => {
        const companyName = `QA Corp ${Date.now()}`;

        await settingsPage.addCompany({
            name: companyName,
            website: 'https://qacorp.example.com',
            industry: 'Quality Assurance',
            location: 'Montreal, QC',
            notes: 'Playwright + TypeScript',
        });

        const companyRow = settingsPage.getCompanyRow(companyName);
        await expect(companyRow).toBeVisible();
        await expect(companyRow).toContainText('Quality Assurance');
        await expect(companyRow).toContainText('Montreal, QC');
    });

    test('should filter companies by name', async () => {
        const companyName = `FilterTech ${Date.now()}`;

        await settingsPage.addCompany({
            name: companyName,
            industry: 'FinTech',
            location: 'Longueuil, QC',
        });

        const companyRow = settingsPage.getCompanyRow(companyName);
        await expect(companyRow).toBeVisible();

        await settingsPage.filterCompanies(companyName);
        await expect(companyRow).toBeVisible();

        await settingsPage.filterCompanies('NonExistentCompanyXYZ999');
        await expect(companyRow).toBeHidden();
    });
});