import { test, expect } from '../fixtures/baseFixtures';

test.describe('Settings - Companies Catalog', () => {
    test('should allow a user to add a new company and see it in the catalog', async ({ settingsPage }) => {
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

    test('should filter companies by name', async ({ settingsPage }) => {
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