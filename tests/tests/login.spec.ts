import { test, expect } from '@playwright/test'

const adminUsername = process.env.ADMIN_USERNAME ?? '';
const adminPassword = process.env.ADMIN_PASSWORD ?? '';

test('should allow a user to sign in with valid credentials', async ({ page }) => {
    //1. Naviage to the application
    await page.goto('/');

    // 2. Verify the sign-in screen is displayed
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

    // 3.  Fill in credentials (replace with your local test user)
    await page.getByPlaceholder('Enter your username').fill(adminUsername);
    await page.getByPlaceholder('Enter your password').fill(adminPassword);

    // 4. Submit the login form
    await page.getByRole('button', { name: 'Sign in' }).click();

    // 5. Verify the user leaves the sign-in screen
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();

});

test('should not allow a user to sign in with invalid credentials', async ({ page }) => {
    //1. Naviage to the application
    await page.goto('http://localhost:3000');

    // 2. Verify the sign-in screen is displayed
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

    // 3.  Fill in credentials (replace with your local test user)
    await page.getByPlaceholder('Enter your username').fill('invalid_user');
    await page.getByPlaceholder('Enter your password').fill('123');

    // 4. Submit the login form
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeHidden();

});