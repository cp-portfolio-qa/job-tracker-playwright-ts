import { test, expect } from '@playwright/test';
import { signInAsAdmin } from '../helpers/auth';
import { AdminUsersPage } from '../pages/AdminUsersPage';

test.describe('Admin User Management', () => {
    let adminUsersPage: AdminUsersPage;

    test.beforeEach(async ({ page }) => {
        await signInAsAdmin(page);
        adminUsersPage = new AdminUsersPage(page);
    });

    test('should allow an admin to create a new user and see it in the All Users table', async () => {
        const timestamp = Date.now();
        const newUsername = `qa.user.${timestamp}`;
        const newEmail = `qa.user.${timestamp}@example.com`;

        await adminUsersPage.createUser({
            username: newUsername,
            password: 'TempPass123!',
            role: 'User',
            gender: 'Not specified',
            firstName: 'QA',
            email: newEmail,
            phone: '+1 555-0199',
        });

        // Verify the new user appears in the All Users table
        const userRow = adminUsersPage.getUserRow(newUsername);
        await expect(userRow).toBeVisible();
        await expect(userRow).toContainText(newEmail);
    });

    test('should not create a user when the temporary password is shorter than 8 characters', async () => {
        const timestamp = Date.now();
        const invalidUsername = `qa.shortpass.${timestamp}`;
        const invalidEmail = `qa.shortpass.${timestamp}@example.com`;

        await expect(adminUsersPage.pageHeading).toBeVisible();

        // Boundary value test: 7-character password (minimum required is 8)
        await adminUsersPage.createUser({
            username: invalidUsername,
            password: 'Pass12!',
            role: 'User',
            gender: 'Not specified',
            firstName: 'QA',
            lastName: 'Negative',
            email: invalidEmail,
            phone: '+1 555-0199',
        });

        // Verify validation message appears and user was not added to the table
        await expect(adminUsersPage.shortPasswordError).toBeVisible();
        await expect(adminUsersPage.getUserRow(invalidUsername)).toBeHidden();
    });
});