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
});