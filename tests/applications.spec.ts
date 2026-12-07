import { test, expect } from '@playwright/test';
import { signInAsUser } from '../helpers/auth';

const KANBAN_STAGE = [
    'Saved',
    'Applied',
    'Phone Screen / Email',
    'Interview',
    'Offer',
    'Accepted',
    'Rejected',
    'Withdrawn',
];

test.describe('Applications Board', () => {
    test.beforeEach(async ({ page }) => {
        await signInAsUser(page);
    });

    test('should display the Applications workspace and all Kanban recruitment stages', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'Applications' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'New Application' })).toBeVisible();

        for (const stage of KANBAN_STAGE) {
            await expect(page.getByText(stage, { exact: true })).toBeVisible();
        }
    });

    test('should allow a user to create a new job application and see it on the obard', async ({ page }) => {
        const timestamp = Date.now();
        const jobTitle = `QA Automation Engineer ${timestamp}`;

        await page.getByRole('button', { name: 'New Application' }).click()
        await expect(page.getByRole('heading', { name: 'New Application' })).toBeVisible();

        await page.getByPlaceholder('e.g. Senior Backend Engineer').fill(jobTitle);
        await page.getByLabel('Company', { exact: true }).selectOption({ index: 1 });
        await page.getByLabel('Status', { exact: true }).selectOption('Applied');
        await page.getByPlaceholder('e.g. Montreal, QC').fill('Longueuil, QC');
        await page.getByPlaceholder('e.g. $120k – $140k').fill('$85k – $95k');
        await page.getByPlaceholder('1 to 10').fill('9');
        await page.getByLabel('Applied Date', { exact: true }).fill('2026-12-07');
        await page.getByPlaceholder('https://...').fill('https://example.com/jobs/qa-playwright');
        await page.getByPlaceholder('Role details, interview prep, key takeaways...').fill('Created via Playwright E2E test');

        // Ajusta el nombre del botón si al final del modal se llama diferente (ej. "Save Application")
        await page.getByRole('button', { name: 'Create Application' }).click();

        await expect(page.getByRole('heading', { name: 'New Application' })).toBeHidden();
        await expect(page.getByText(`Application "${jobTitle}" created`)).toBeVisible();
        await expect(page.getByText(jobTitle, { exact: true })).toBeVisible();

    });

});
