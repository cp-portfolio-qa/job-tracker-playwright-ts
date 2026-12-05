import { test, expect } from '@playwright/test'

const adminUsername = process.env.ADMIN_USERNAME ?? '';
const adminPassword = process.env.ADMIN_PASSWORD ?? '';

test.describe('Admin User Management', () => {

    test('should allow and admin to create a new user and see it in the All users table', async ({ page }) => {
        // Generate unique test data to avoid duplicate user errors on repeated runs.
        const timestamp = Date.now();
        const newUsername = `qa.user.${timestamp}`;
        const newEmail = `qa.user.${timestamp}@example.com`;

        // 1. Sign in as Admin (intentionnaly duplicated for now - we will refactor this later)
        await page.goto('/');
        await page.getByPlaceholder('Enter your username').fill(adminUsername);
        await page.getByPlaceholder('Enter your password').fill(adminPassword);
        await page.getByRole('button', { name: 'Sign In' }).click();

        await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();

        // 2. Fill out the Create User form
        await page.getByPlaceholder('e.g. jane.doe', { exact: true }).fill(newUsername);
        await page.getByPlaceholder('Minimum 8 characters').fill('TempPass123!');
        await page.getByLabel('Role').selectOption('User');
        await page.getByLabel('Gender').selectOption('Not specified');
        await page.getByPlaceholder('e.g. Jane', { exact: true }).fill('QA');
        await page.getByPlaceholder('e.g. jane.doe@example.com').fill(newEmail);
        await page.getByPlaceholder('e.g. +1 555-0100').fill('+1 555-0199');

        // 3. Submit the form
        await page.getByRole('button', { name: 'Create User' }).click();

        // 4. Verify the new user appears in the All Users table
        const userRow = page.getByRole('row', { name: newUsername });
        await expect(userRow).toBeVisible();
        await expect(userRow).toContainText(newEmail);

    });

    test('should not create a user when the temporary password is shorter than 8 characters', async ({ page }) => {
        const timestamp = Date.now();
        const invalidUsername = `qa.shortpass.${timestamp}`;
        const invalidEmail = `qa.shortpass.${timestamp}@example.com`;

        // 1.  Sing in as Admin (intentionally duplicated for now)
        await page.goto('/');
        await page.getByPlaceholder('Enter your username').fill(adminUsername);
        await page.getByPlaceholder('Enter your password').fill(adminPassword);
        await page.getByRole('button', { name: 'Sign In' }).click();

        await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();

        // 2. Fill out the form with a password shorter than  8 characters (7 chars -boundary value!)
        await page.getByPlaceholder('e.g. jane.doe', { exact: true }).fill(invalidUsername);
        await page.getByPlaceholder('Minimum 8 characters').fill('Pass12!');
        await page.getByLabel('Role').selectOption('User');
        await page.getByLabel('Gender').selectOption('Not specified');
        await page.getByPlaceholder('e.g. Jane', { exact: true }).fill('QA');
        await page.getByPlaceholder('e.g. Doe', { exact: true }).fill('Negative');
        await page.getByPlaceholder('e.g. jane.doe@example.com').fill(invalidEmail);
        await page.getByPlaceholder('e.g. +1 555-0100').fill('+1 555-0199');

        // 3. Attempt to create the user
        await page.getByRole('button', { name: 'Create User' }).click();

        // 4. Verify THE USER WAS not ADDED to the All Users table
        await expect(page.getByText('Temporary password must be at least 8 characters long')).toBeVisible();
        await expect(page.getByRole('row', { name: invalidUsername })).toBeHidden();

    });

});
