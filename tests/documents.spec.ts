import { test, expect } from '../fixtures/baseFixtures';

test.describe('Application Documents (Links & File Uploads)', { tag: '@regression' }, () => {
    test('should attach an external link and delete it via confirmation dialog', async ({
        page,
        applicationsPage,
        applicationDocumentsPage,
    }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();
        await page.locator('article').first().click();

        await applicationDocumentsPage.openTab();

        const title = `QA Link ${Date.now()}`;
        await applicationDocumentsPage.addExternalLink({
            type: 'CV / Resume',
            title,
            url: 'https://example.com/cv-qa-automation',
        });

        await expect(applicationDocumentsPage.addedBanner).toBeVisible();

        const card = applicationDocumentsPage.getDocumentCard(title);
        await expect(card).toBeVisible();
        await expect(card).toContainText('CV / Resume');
        await expect(card).toContainText('Link ·');
        await expect(card.getByRole('button', { name: 'Delete' })).toBeVisible();

        // Confirm form resets after submission
        await expect(applicationDocumentsPage.titleInput).toHaveValue('');
        await expect(applicationDocumentsPage.urlInput).toHaveValue('');

        await applicationDocumentsPage.deleteDocument(title);
        await expect(applicationDocumentsPage.deletedBanner).toBeVisible();
        await expect(card).toBeHidden();
    });

    test('should upload an in-memory file, keep Upload File mode, and delete the file', async ({
        page,
        applicationsPage,
        applicationDocumentsPage,
    }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();
        await page.locator('article').first().click();

        await applicationDocumentsPage.openTab();

        const title = `QA Cover Letter ${Date.now()}`;
        await applicationDocumentsPage.uploadInMemoryFile({
            type: 'Cover Letter',
            title,
            fileName: 'qa-cover-letter.txt',
            mimeType: 'text/plain',
            content: 'Playwright E2E file upload test content.',
        });

        const card = applicationDocumentsPage.getDocumentCard(title);
        await expect(card).toBeVisible();

        try {
            await expect(applicationDocumentsPage.addedBanner).toBeVisible();
            await expect(card).toContainText('Cover Letter');
            await expect(card).toContainText('File ·');

            // Confirm form clears inputs and stays in Upload File mode after upload
            await expect(applicationDocumentsPage.titleInput).toHaveValue('');
            await expect(applicationDocumentsPage.titleInput).toHaveAttribute(
                'placeholder',
                /defaults to filename/i
            );
            await expect(applicationDocumentsPage.fileInput).toHaveValue('');
            await expect(applicationDocumentsPage.urlInput).toBeDisabled();
            await expect(applicationDocumentsPage.fileInput).toBeEnabled();

            // Confirm switching back to External Link toggles both fields properly
            await applicationDocumentsPage.externalLinkButton.click();
            await expect(applicationDocumentsPage.urlInput).toBeEnabled();
            await expect(applicationDocumentsPage.fileInput).toBeDisabled();
        } finally {
            if (await card.isVisible()) {
                await applicationDocumentsPage.deleteDocument(title);
                await expect(applicationDocumentsPage.deletedBanner).toBeVisible();
                await expect(card).toBeHidden();
            }
        }
    });
});