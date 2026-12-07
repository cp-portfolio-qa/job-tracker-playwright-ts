import { test, expect } from '@playwright/test';
import { signInAsUser } from '../helpers/auth';

test.describe('Settings - Companies Catalog', () => {
    test.beforeEach(async ({ page }) => {
        await signInAsUser(page);
        await page.getByRole('button', { name: 'Settings', exact: true }).click();
        await page.getByRole('button', { name: 'Companies Catalog' }).click();
        await expect(page.getByRole('heading', { name: 'Companies Catalog' })).toBeVisible();
    });

    test('should allow a user to add a new company and see it in the catalog', async ({ page }) => {
        const timestamp = Date.now();
        const companyName = `QA Corp ${timestamp}`;

        await page.getByPlaceholder('e.g. Linear').fill(companyName);
        await page.getByPlaceholder('https://linear.app').fill('https://qacorp.example.com');
        await page.getByPlaceholder('e.g. Developer Tools').fill('Quality Assurance');
        await page.getByPlaceholder('e.g. San Francisco, CA').fill('Montreal, QC');
        await page.getByPlaceholder('Culture notes, tech stack...').fill('Playwright + TypeScript');

        await page.getByRole('button', { name: 'Add Company' }).click();

        const companyRow = page.getByRole('row', { name: companyName });
        await expect(companyRow).toBeVisible();
        await expect(companyRow).toContainText('Quality Assurance');
        await expect(companyRow).toContainText('Montreal, QC');
    });

    test('should filter companies by name', async ({ page }) => {
        const timestamp = Date.now();
        const companyName = `FilterTech ${timestamp}`;

        await page.getByPlaceholder('e.g. Linear').fill(companyName);
        await page.getByPlaceholder('e.g. Developer Tools').fill('FinTech');
        await page.getByPlaceholder('e.g. San Francisco, CA').fill('Longueuil, QC');
        await page.getByRole('button', { name: 'Add Company' }).click();

        const companyRow = page.getByRole('row', { name: companyName });
        await expect(companyRow).toBeVisible();

        const filterInput = page.getByPlaceholder('Filter companies by name, industry, or location...');
        await filterInput.fill(companyName);
        await expect(companyRow).toBeVisible();

        await filterInput.fill('NonExistentCompanyXYZ999');
        await expect(companyRow).toBeHidden();
    });
});