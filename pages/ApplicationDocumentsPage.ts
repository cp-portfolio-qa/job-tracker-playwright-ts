import { expect, type Locator, type Page } from '@playwright/test';

export type DocumentTypeLabel = 'CV / Resume' | 'Cover Letter' | 'Portfolio' | 'Other';

export class ApplicationDocumentsPage {
    readonly page: Page;

    // Navigation & section state
    readonly documentsTab: Locator;
    readonly addDocumentHeading: Locator;
    readonly emptyStateMessage: Locator;
    readonly addedBanner: Locator;
    readonly deletedBanner: Locator;

    // Mode switchers
    readonly externalLinkButton: Locator;
    readonly uploadFileButton: Locator;

    // Form fields
    readonly documentTypeSelect: Locator;
    readonly titleInput: Locator;
    readonly urlInput: Locator;
    readonly fileInput: Locator;
    readonly addButton: Locator;

    // Modal close control
    readonly closeModalButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.documentsTab = page.getByRole('tab', { name: 'Documents' });
        this.addDocumentHeading = page.getByText('Add Document', { exact: true });
        this.emptyStateMessage = page.getByText('No documents attached yet.');
        this.addedBanner = page.getByText('Document added.');
        this.deletedBanner = page.getByText('Document deleted.');

        this.externalLinkButton = page.getByRole('button', { name: 'External Link' });
        this.uploadFileButton = page.getByRole('button', { name: 'Upload File' });

        // Scope <select> by an option unique to Document Type to avoid hitting the topbar language selector
        this.documentTypeSelect = page.locator('select').filter({
            has: page.locator('option', { hasText: 'Cover Letter' }),
        });

        // Match placeholder in both External Link and Upload File modes
        this.titleInput = page.getByPlaceholder(/Tailored Resume v2|defaults to filename/i);
        this.urlInput = page.getByPlaceholder('https://drive.google.com/...');
        this.fileInput = page.locator('input[type="file"]');
        this.addButton = page.getByRole('button', { name: 'Add', exact: true });

        this.closeModalButton = page.getByRole('button', { name: 'Close', exact: true });
    }

    // Open the Documents tab inside an already-open Application Details modal
    async openTab(): Promise<void> {
        await this.documentsTab.click();
        await expect(this.addDocumentHeading).toBeVisible();
    }

    // Attach an external link document
    async addExternalLink(options: {
        type: DocumentTypeLabel;
        title: string;
        url: string;
    }): Promise<void> {
        await this.externalLinkButton.click();
        await this.documentTypeSelect.selectOption({ label: options.type });
        await this.titleInput.fill(options.title);
        await this.urlInput.fill(options.url);
        await this.addButton.click();
    }

    // Attach an in-memory file using Playwright's buffer upload
    async uploadInMemoryFile(options: {
        type: DocumentTypeLabel;
        title: string;
        fileName: string;
        mimeType: string;
        content: string;
    }): Promise<void> {
        await this.uploadFileButton.click();
        await expect(this.urlInput).toBeDisabled();
        await expect(this.fileInput).toBeEnabled();
        await this.documentTypeSelect.selectOption({ label: options.type });
        await this.titleInput.fill(options.title);
        await this.fileInput.setInputFiles({
            name: options.fileName,
            mimeType: options.mimeType,
            buffer: Buffer.from(options.content, 'utf-8'),
        });
        await this.addButton.click();
    }

    // Locate the innermost card container matching a document title and containing a Delete button
    getDocumentCard(title: string): Locator {
        return this.page
            .locator('div')
            .filter({ hasText: title })
            .filter({ has: this.page.getByRole('button', { name: 'Delete' }) })
            .last();
    }

    // Delete a document card and accept the native browser confirm() dialog
    async deleteDocument(title: string): Promise<void> {
        const card = this.getDocumentCard(title);
        await expect(card).toBeVisible();

        this.page.once('dialog', async (dialog) => {
            expect(dialog.message()).toBe(`Delete document "${title}"?`);
            await dialog.accept();
        });

        await card.getByRole('button', { name: 'Delete' }).click();
    }
}