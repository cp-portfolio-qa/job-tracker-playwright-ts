import { test, expect } from '../fixtures/baseFixtures';
import { buildCompanyData } from '../utils/testDataFactory';

test.describe('Settings - Companies Catalog', { tag: '@regression' }, () => {
    test('should allow a user to add a new company and see it in the catalog', { tag: '@smoke' }, async ({ settingsPage }) => {
        const companyData = buildCompanyData();

        await settingsPage.addCompany(companyData);

        const companyRow = settingsPage.getCompanyRow(companyData.name);
        await expect(companyRow).toBeVisible();
        await expect(companyRow).toContainText(companyData.industry!);
        await expect(companyRow).toContainText(companyData.location!);
    });

    test('should filter companies by name', async ({ settingsPage }) => {
        const companyData = buildCompanyData({
            industry: 'FinTech',
            location: 'Longueuil, QC',
        });

        await settingsPage.addCompany(companyData);

        const companyRow = settingsPage.getCompanyRow(companyData.name);
        await expect(companyRow).toBeVisible();

        await settingsPage.filterCompanies(companyData.name);
        await expect(companyRow).toBeVisible();

        await settingsPage.filterCompanies('NonExistentCompanyXYZ999');
        await expect(companyRow).toBeHidden();
    });
});