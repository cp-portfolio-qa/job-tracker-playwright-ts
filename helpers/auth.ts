import { expect, type Page } from '@playwright/test';

export async function singIn(page: Page, username: string, password: string): Promise<void> {
    await page.goto('/');
    await page.getByPlaceholder('Enter your username').fill(username);
    await page.getByPlaceholder('Enter your password').fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();
}

export async function signInAsAdmin(page: Page): Promise<void> {
    const adminUsername = process.env.ADMIN_USERNAME ?? '';
    const adminPassword = process.env.ADMIN_PASSWORD ?? '';

    await singIn(page, adminUsername, adminPassword);
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
}

export async function signInAsUser(page: Page): Promise<void> {
    const userUsername = process.env.USER_USERNAME ?? '';
    const userPassword = process.env.USER_PASSWORD ?? '';

    await singIn(page, userUsername, userPassword);
    await expect(page.getByRole('heading', { name: 'Applications' })).toBeVisible();
}