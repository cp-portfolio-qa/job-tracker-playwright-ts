import { expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

// Authenticate as an administrator using environment credentials and LoginPage POM
export async function signInAsAdmin(page: Page): Promise<void> {
    const adminUsername = process.env.ADMIN_USERNAME ?? '';
    const adminPassword = process.env.ADMIN_PASSWORD ?? '';

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.signIn(adminUsername, adminPassword);

    // Confirm successful redirection to the Admin dashboard
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
}

// Authenticate as a standard user using environment credentials and LoginPage POM
export async function signInAsUser(page: Page): Promise<void> {
    const userUsername = process.env.USER_USERNAME ?? '';
    const userPassword = process.env.USER_PASSWORD ?? '';

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.signIn(userUsername, userPassword);

    // Confirm successful redirection to the Applications workspace
    await expect(page.getByRole('heading', { name: 'Applications' })).toBeVisible();
}