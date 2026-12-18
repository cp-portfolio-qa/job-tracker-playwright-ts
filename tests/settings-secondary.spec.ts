import { test, expect } from '../fixtures/baseFixtures';

test.describe('Settings — Security & About', { tag: '@regression' }, () => {
    test('should reject password update when current password is incorrect', async ({
        page,
        applicationsPage,
    }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();
        await page.getByRole('button', { name: 'Settings' }).click();
        await page.getByRole('button', { name: 'Security' }).click();

        await expect(page.getByText('Change Password', { exact: true })).toBeVisible();

        // Using placeholders confirmed in UI screenshots until <label for> wiring is verified
        await page.getByPlaceholder('Enter your current password').fill('WrongCurrentPass123!');
        await page.getByPlaceholder('Minimum 8 characters').fill('NewStrongPass123!');
        await page.getByPlaceholder('Re-enter new password').fill('NewStrongPass123!');
        await page.getByRole('button', { name: 'Update Password' }).click();

        await expect(page.getByText('Current password is incorrect')).toBeVisible();
    });

    test('should display proprietary license and author contact in About view', async ({
        page,
        applicationsPage,
    }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();
        await page.getByRole('button', { name: 'Settings' }).click();
        await page.getByRole('button', { name: 'About' }).click();

        await expect(
            page.getByText(/local-first, desktop-first workspace to organize job applications/i)
        ).toBeVisible();
        await expect(page.getByText(/Proprietary\s*[—–-]\s*All Rights Reserved/)).toBeVisible();
        await expect(
            page.getByText('© 2026 CARLOS MAURICIO PELAEZ. All rights reserved.')
        ).toBeVisible();
        await expect(page.getByText('carlos.pelaez.dev@gmail.com')).toBeVisible();
    });
});