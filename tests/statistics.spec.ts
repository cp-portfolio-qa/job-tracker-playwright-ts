import { test, expect } from "@playwright/test";
import { signInAsUser } from "../helpers/auth";

test.describe('Statistics & Analytics Dashboard', () => {
    test.beforeEach(async ({ page }) => {
        await signInAsUser(page);
        await page.getByRole('button', { name: 'Statistics', exact: true }).click();
        await expect(page.getByRole('heading', { name: 'Statistics & Analytics' })).toBeVisible();

    })

    test('should display KPI Sumayr cards, analytics sections, and switch time filter', async ({ page }) => {
        // 1. Verify the 4 main KPI summary cards
        await expect(page.getByText('TOTAL APPLICATIONS')).toBeVisible();
        await expect(page.getByText('ACTIVE PROCESSES')).toBeVisible();
        await expect(page.getByText('INTERVIEW RATE')).toBeVisible();
        await expect(page.getByText('OFFERS & AVG SCORE')).toBeVisible();

        // 2. Verify all analytics chart and breakdown sections
        await expect(page.getByText('Pipeline by Status')).toBeVisible();
        await expect(page.getByText('Applications Over Time')).toBeVisible();
        await expect(page.getByText('By Job Category')).toBeVisible();
        await expect(page.getByText('Work Mode & Top Locations')).toBeVisible();
        await expect(page.getByText('Top Industries & Companies')).toBeVisible();

        // 3. Switch across time range filters and confirm the dashboard stays rendered
        await page.getByRole('button', { name: 'Last 30 days' }).click();
        await expect(page.getByText('TOTAL APPLICATIONS')).toBeVisible();

        await page.getByRole('button', { name: 'Last 90 days' }).click();
        await expect(page.getByText('TOTAL APPLICATIONS')).toBeVisible();

        await page.getByRole('button', { name: 'All time' }).click();
        await expect(page.getByText('TOTAL APPLICATIONS')).toBeVisible();
    });

    test('should download a CSV report when clicking Export CSV', async ({ page }) => {
        // Register the download listener BEFORE clicking the export button
        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: 'Export CSV' }).click();

        const download = await downloadPromise;
        expect(download.suggestedFilename()).toMatch(/\.csv$/i);
    });

});