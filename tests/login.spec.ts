import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const adminUsername = process.env.ADMIN_USERNAME ?? '';
const adminPassword = process.env.ADMIN_PASSWORD ?? '';

test.describe('Authentication', () => {
    let loginPage: LoginPage;

    // Instantiate LoginPage and navigate to the login screen before each test
    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
    });

    test('should allow a user to sign in with valid credentials', async ({ page }) => {
        await loginPage.signIn(adminUsername, adminPassword);

        // Verify the user leaves the sign-in screen and accesses the dashboard
        await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
    });

    test('should not allow a user to sign in with invalid credentials', async ({ page }) => {
        await loginPage.signIn('invalid_user', 'wrong_password');

        // Verify the user remains on the sign-in screen using the POM locator
        await expect(loginPage.signInHeading).toBeVisible();
        await expect(page.getByRole('heading', { name: 'User Management' })).toBeHidden();
    });
});