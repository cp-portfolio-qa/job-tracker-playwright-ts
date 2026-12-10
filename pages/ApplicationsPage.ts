import { expect, type Locator, type Page } from '@playwright/test';

// Typed contract for creating a job application with required and optional fields
export interface ApplicationFormData {
    jobTitle: string;
    companyIndex?: number;
    status?: string;
    location?: string;
    salary?: string;
    score?: string;
    appliedDate?: string;
    jobUrl?: string;
    notes?: string;
}

export class ApplicationsPage {
    readonly page: Page;

    // Workspace header and view controls
    readonly pageHeading: Locator;
    readonly newApplicationButton: Locator;
    readonly listViewButton: Locator;
    readonly searchInput: Locator;

    // Modal headings
    readonly newApplicationHeading: Locator;
    readonly applicationDetailsHeading: Locator;

    // Form inputs inside New Application and Application Details modals
    readonly jobTitleInput: Locator;
    readonly companySelect: Locator;
    readonly statusSelect: Locator;
    readonly locationInput: Locator;
    readonly salaryInput: Locator;
    readonly scoreInput: Locator;
    readonly appliedDateInput: Locator;
    readonly jobUrlInput: Locator;
    readonly notesInput: Locator;

    // Modal action buttons
    readonly createApplicationButton: Locator;
    readonly saveChangesButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize static locators once (Single Source of Truth)
        this.pageHeading = page.getByRole('heading', { name: 'Applications' });
        this.newApplicationButton = page.getByRole('button', { name: 'New Application' });
        this.listViewButton = page.getByRole('button', { name: 'List', exact: true });
        this.searchInput = page.getByPlaceholder('Search job title or company');

        this.newApplicationHeading = page.getByRole('heading', { name: 'New Application' });
        this.applicationDetailsHeading = page.getByRole('heading', { name: 'Application Details' });

        // Strict Mode protections ({ exact: true }) are centralized here
        this.jobTitleInput = page.getByPlaceholder('e.g. Senior Backend Engineer');
        this.companySelect = page.getByLabel('Company', { exact: true });
        this.statusSelect = page.getByLabel('Status', { exact: true });
        this.locationInput = page.getByPlaceholder('e.g. Montreal, QC');
        this.salaryInput = page.getByPlaceholder('e.g. $120k – $140k');
        this.scoreInput = page.getByPlaceholder('1 to 10');
        this.appliedDateInput = page.getByLabel('Applied Date', { exact: true });
        this.jobUrlInput = page.getByPlaceholder('https://...');
        this.notesInput = page.getByPlaceholder('Role details, interview prep, key takeaways...');

        this.createApplicationButton = page.getByRole('button', { name: 'Create Application' });
        this.saveChangesButton = page.getByRole('button', { name: 'Save Changes' });
    }

    // --- Dynamic Locators (elements generated at runtime) ---

    getStageHeading(stageName: string): Locator {
        return this.page.getByText(stageName, { exact: true });
    }

    getApplicationCard(jobTitle: string): Locator {
        return this.page.getByText(jobTitle, { exact: true });
    }

    getApplicationRow(jobTitle: string): Locator {
        return this.page.getByRole('row', { name: jobTitle });
    }

    getCreatedNotification(jobTitle: string): Locator {
        return this.page.getByText(`Application "${jobTitle}" created`);
    }

    // --- High-Level User Workflows ---

    // Open the creation modal, fill provided fields, submit, and wait until the modal closes
    async createApplication(data: ApplicationFormData): Promise<void> {
        await this.newApplicationButton.click();
        await expect(this.newApplicationHeading).toBeVisible();

        await this.jobTitleInput.fill(data.jobTitle);
        await this.companySelect.selectOption({ index: data.companyIndex ?? 1 });
        await this.statusSelect.selectOption(data.status ?? 'Applied');

        if (data.location) {
            await this.locationInput.fill(data.location);
        }
        if (data.salary) {
            await this.salaryInput.fill(data.salary);
        }
        if (data.score) {
            await this.scoreInput.fill(data.score);
        }
        if (data.appliedDate) {
            await this.appliedDateInput.fill(data.appliedDate);
        }
        if (data.jobUrl) {
            await this.jobUrlInput.fill(data.jobUrl);
        }
        if (data.notes) {
            await this.notesInput.fill(data.notes);
        }

        await this.createApplicationButton.click();
        await expect(this.newApplicationHeading).toBeHidden();
    }

    // Switch from Kanban board to List table view
    async switchToListView(): Promise<void> {
        await this.listViewButton.click();
    }

    // Filter applications using the search bar
    async searchApplication(query: string): Promise<void> {
        await this.searchInput.fill(query);
    }

    // Open an application row in List view and update its recruitment status
    async updateApplicationStatus(jobTitle: string, newStatus: string): Promise<void> {
        const appRow = this.getApplicationRow(jobTitle);
        await appRow.getByRole('button', { name: 'View / Edit' }).click();
        await expect(this.applicationDetailsHeading).toBeVisible();

        await this.statusSelect.selectOption(newStatus);
        await this.saveChangesButton.click();
        await expect(this.applicationDetailsHeading).toBeHidden();
    }

    // Register native confirmation dialog listener and delete the target application row
    async deleteApplication(jobTitle: string): Promise<void> {
        const appRow = this.getApplicationRow(jobTitle);

        // Use page.once so the listener automatically detaches after handling this dialog
        this.page.once('dialog', async (dialog) => {
            expect(dialog.message()).toContain(
                `Delete application "${jobTitle}"? This will also delete its stages and contacts.`
            );
            await dialog.accept();
        });

        await appRow.getByRole('button', { name: 'Delete', exact: true }).click();
    }
}