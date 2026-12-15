import { test, expect } from '../fixtures/baseFixtures';
import { buildUserData } from '../utils/testDataFactory';

// Override default user session with the pre-authenticated administrator state
test.use({ storageState: '.auth/admin.json' });

test.describe('Admin User Management', { tag: '@regression' }, () => {
    test('should allow an admin to create a new user and see it in the All Users table', { tag: '@smoke' }, async ({ adminUsersPage }) => {
        const userData = buildUserData();

        await adminUsersPage.createUser(userData);

        // Verify the new user appears in the All Users table
        const userRow = adminUsersPage.getUserRow(userData.username);
        await expect(userRow).toBeVisible();
        await expect(userRow).toContainText(userData.email);
    });

    test('should not create a user when the temporary password is shorter than 8 characters', async ({ adminUsersPage }) => {
        // Boundary value test: 7-character password (minimum required is 8)
        const invalidUserData = buildUserData({
            password: 'Pass12!',
            lastName: 'Negative',
        });

        await expect(adminUsersPage.pageHeading).toBeVisible();

        await adminUsersPage.createUser(invalidUserData);

        // Verify validation message appears and user was not added to the table
        await expect(adminUsersPage.shortPasswordError).toBeVisible();
        await expect(adminUsersPage.getUserRow(invalidUserData.username)).toBeHidden();
    });
});