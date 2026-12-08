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

    test('should switch to List view, search and application, and update its status', async ({ page }) => {
        const timestamp = Date.now();
        const jobTitle = `QA Edit Test ${timestamp}`;

        // 1.  Create a dedicated application to keep the test isolated
        await page.getByRole('button', { name: 'New Application' }).click();
        await page.getByPlaceholder('e.g. Senior Backend Engineer').fill(jobTitle);
        await page.getByLabel('Company', { exact: true }).selectOption({ index: 1 });
        await page.getByLabel('Status').selectOption('Applied');
        await page.getByRole('button', { name: 'Create Application' }).click();
        await expect(page.getByRole('heading', { name: 'New Application' })).toBeHidden();

        // 2. Switch to List view and search for the application
        await page.getByRole('button', { name: 'List', exact: true }).click();
        await page.getByPlaceholder('Search job title or company').fill(jobTitle);

        const appRow = page.getByRole('row', { name: jobTitle });
        await expect(appRow).toBeVisible();
        await expect(appRow).toContainText('Applied');

        // 3. Open View / Edit for that specific row and update status to Interview
        await appRow.getByRole('button', { name: 'View / Edit' }).click();
        await expect(page.getByRole('heading', { name: 'Application Details' })).toBeVisible();

        await page.getByLabel('Status', { exact: true }).selectOption('Interview');
        await page.getByRole('button', { name: 'Save Changes' }).click();

        // 4. Verify the modal closed and the row displays the updated status
        await expect(page.getByRole('heading', { name: 'Application Details' })).toBeHidden();
        await expect(appRow).toContainText('Interview');

    });

    test('should delete an application from List view after confirming the dialog', async ({ page }) => {
        const timestamp = Date.now();
        const jobTitle = `QA Delete Test ${timestamp}`;

        // 1. Create a dedicated application to delete
        await page.getByRole('button', { name: 'New Application' }).click();
        await page.getByPlaceholder('e.g. Senior Backend Engineer').fill(jobTitle);
        await page.getByLabel('Company', { exact: true }).selectOption({ index: 1 });
        await page.getByLabel('Status').selectOption('Saved');
        await page.getByRole('button', { name: 'Create Application' }).click();
        await expect(page.getByRole('heading', { name: 'New Application' })).toBeHidden();

        // 2. Switch lo List view and locate the application row
        await page.getByRole('button', { name: 'List', exact: true }).click();
        await page.getByPlaceholder('Search job title or company').fill(jobTitle);

        const appRow = page.getByRole('row', { name: jobTitle });
        await expect(appRow).toBeVisible();

        // 3.  Register the native dialog handler BEFORE clicking Delete
        page.on('dialog', async dialog => {
            expect(dialog.message()).toContain(`Delete application "${jobTitle}"? This will also delete its stages and contacts.`);
            await dialog.accept();
        });

        await appRow.getByRole('button', { name: 'Delete', exact: true }).click();

        // 4. Verify the application row is removed from the table
        await expect(appRow).toBeHidden();

    });

});
