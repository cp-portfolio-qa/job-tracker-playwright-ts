import { test, expect } from '@playwright/test'
import { signInAsAdmin, singIn } from '../helpers/auth'

const adminUsername = process.env.ADMIN_USERNAME ?? '';
const adminPassword = process.env.ADMIN_PASSWORD ?? '';

test.describe('Authentication', () => {
    test('should allow a user to sign in with valid credentials', async ({ page }) => {
        await singIn(page, adminUsername, adminPassword);

        // Verify the user leaves the sign-in screen
        await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();

    });

    test('should not allow a user to sign in with invalid credentials', async ({ page }) => {
        await singIn(page, 'invalid_user', 'wrong_password');

        await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'User Management' })).toBeHidden();

    });

});

