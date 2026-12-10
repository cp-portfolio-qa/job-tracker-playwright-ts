import { expect, type Locator, type Page } from "@playwright/test";

export class LoginPage {
    // Reference to the Playwriht Page instance provided by each test
    readonly page: Page;

    // Centralized locators for all interactive and verificable elements on the Login screenreadonly userNameInput: Locator;
    readonly signInHeading: Locator;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly signInButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators once (Single Source of Truth)
        // Note: Heading uses lowercase 'i' ('Sign in'), while button uses uppercase 'I' ('Sign In')
        this.signInHeading = page.getByRole('heading', { name: 'Sign in' });
        this.usernameInput = page.getByPlaceholder('Enter your username');
        this.passwordInput = page.getByPlaceholder('Enter your password');
        this.signInButton = page.getByRole('button', { name: 'Sign In' });
    }

    // Navigate to the login page (baseURL is configured in playwright.config.ts)
    async goto(): Promise<void> {
        await this.page.goto('/');
        await expect(this.signInHeading).toBeVisible();
    }

    // Perform the complete sign-in action using the encapsulated locators
    async signIn(username: string, password: string): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.signInButton.click();
    }

}