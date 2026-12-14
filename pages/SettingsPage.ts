import { expect, type Locator, type Page } from '@playwright/test';

// Typed contract for creating a company in the Companies Catalog
export interface CompanyFormData {
    name: string;
    website?: string;
    industry?: string;
    location?: string;
    notes?: string;
}

export class SettingsPage {
    readonly page: Page;

    // Navigation & section headings
    readonly settingsNavButton: Locator;
    readonly companiesCatalogTab: Locator;
    readonly companiesCatalogHeading: Locator;

    // Add Company form inputs & submit button
    readonly companyNameInput: Locator;
    readonly websiteInput: Locator;
    readonly industryInput: Locator;
    readonly locationInput: Locator;
    readonly notesInput: Locator;
    readonly addCompanyButton: Locator;

    // Catalog search filter
    readonly filterInput: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize static locators once (Single Source of Truth)
        this.settingsNavButton = page.getByRole('button', { name: 'Settings', exact: true });
        this.companiesCatalogTab = page.getByRole('button', { name: 'Companies Catalog' });
        this.companiesCatalogHeading = page.getByRole('heading', { name: 'Companies Catalog' });

        this.companyNameInput = page.getByPlaceholder('e.g. Linear');
        this.websiteInput = page.getByPlaceholder('https://linear.app');
        this.industryInput = page.getByPlaceholder('e.g. Developer Tools');
        this.locationInput = page.getByPlaceholder('e.g. San Francisco, CA');
        this.notesInput = page.getByPlaceholder('Culture notes, tech stack...');
        this.addCompanyButton = page.getByRole('button', { name: 'Add Company' });

        this.filterInput = page.getByPlaceholder('Filter companies by name, industry, or location...');
    }

    // Dynamic locator for a specific company row in the catalog table
    getCompanyRow(companyName: string): Locator {
        return this.page.getByRole('row', { name: companyName });
    }

    // Navigate to Settings -> Companies Catalog and wait for the form to be ready
    async gotoCompaniesCatalog(): Promise<void> {
        await this.settingsNavButton.click();
        await this.companiesCatalogTab.click();
        await expect(this.companiesCatalogHeading).toBeVisible();
        await expect(this.companyNameInput).toBeVisible();
    }

    // Fill provided company details and submit the catalog form
    async addCompany(data: CompanyFormData): Promise<void> {
        await this.companyNameInput.fill(data.name);

        if (data.website) {
            await this.websiteInput.fill(data.website);
        }
        if (data.industry) {
            await this.industryInput.fill(data.industry);
        }
        if (data.location) {
            await this.locationInput.fill(data.location);
        }
        if (data.notes) {
            await this.notesInput.fill(data.notes);
        }

        // Guard against an initial React re-render clearing the first controlled input
        if ((await this.companyNameInput.inputValue()) !== data.name) {
            await this.companyNameInput.fill(data.name);
        }
        await expect(this.companyNameInput).toHaveValue(data.name);

        await this.addCompanyButton.click();
    }

    // Filter the companies catalog by name, industry, or location
    async filterCompanies(query: string): Promise<void> {
        await this.filterInput.fill(query);
    }
}