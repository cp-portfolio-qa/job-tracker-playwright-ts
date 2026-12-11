import { type Locator, type Page } from '@playwright/test';

// Typed contract for creating a user account in the Admin panel
export interface UserFormData {
    username: string;
    password: string;
    role?: string;
    gender?: string;
    firstName: string;
    lastName?: string;
    email: string;
    phone?: string;
}

export class AdminUsersPage {
    readonly page: Page;

    // Dashboard heading & validation messages
    readonly pageHeading: Locator;
    readonly shortPasswordError: Locator;

    // Create User form controls
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly roleSelect: Locator;
    readonly genderSelect: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly phoneInput: Locator;
    readonly createUserButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.pageHeading = page.getByRole('heading', { name: 'User Management' });
        this.shortPasswordError = page.getByText('Temporary password must be at least 8 characters long');

        // Exact match protects against substring collisions with email and last name placeholders
        this.usernameInput = page.getByPlaceholder('e.g. jane.doe', { exact: true });
        this.passwordInput = page.getByPlaceholder('Minimum 8 characters');
        this.roleSelect = page.getByLabel('Role');
        this.genderSelect = page.getByLabel('Gender');
        this.firstNameInput = page.getByPlaceholder('e.g. Jane', { exact: true });
        this.lastNameInput = page.getByPlaceholder('e.g. Doe', { exact: true });
        this.emailInput = page.getByPlaceholder('e.g. jane.doe@example.com');
        this.phoneInput = page.getByPlaceholder('e.g. +1 555-0100');
        this.createUserButton = page.getByRole('button', { name: 'Create User' });
    }

    // Dynamic locator for a specific user row in the All Users table
    getUserRow(username: string): Locator {
        return this.page.getByRole('row', { name: username });
    }

    // Fill out the Create User form and submit
    async createUser(data: UserFormData): Promise<void> {
        await this.usernameInput.fill(data.username);
        await this.passwordInput.fill(data.password);
        await this.roleSelect.selectOption(data.role ?? 'User');
        await this.genderSelect.selectOption(data.gender ?? 'Not specified');
        await this.firstNameInput.fill(data.firstName);

        if (data.lastName) {
            await this.lastNameInput.fill(data.lastName);
        }

        await this.emailInput.fill(data.email);

        if (data.phone) {
            await this.phoneInput.fill(data.phone);
        }

        await this.createUserButton.click();
    }
}