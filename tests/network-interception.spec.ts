import { test, expect } from '../fixtures/baseFixtures';
import { buildApplicationData } from '../utils/testDataFactory';

test.describe('Network Validation & Fault Interception', { tag: '@regression' }, () => {
    test('should validate HTTP 201 response and JSON payload when creating an application', async ({
        page,
        applicationsPage,
    }) => {
        const applicationData = buildApplicationData();

        // Register the response listener BEFORE triggering the UI action to avoid race conditions
        const createResponsePromise = page.waitForResponse(
            (response) =>
                response.url().includes('/api/applications') &&
                response.request().method() === 'POST'
        );

        await applicationsPage.createApplication(applicationData);

        const response = await createResponsePromise;
        expect(response.status()).toBe(201);

        // Validate the persisted backend payload matches the submitted job title
        const responseBody = await response.json();
        const savedTitle = responseBody.job_title ?? responseBody.jobTitle;
        expect(savedTitle).toBe(applicationData.jobTitle);

        // Confirm UI toast and Kanban card match the confirmed API response
        await expect(applicationsPage.getCreatedNotification(applicationData.jobTitle)).toBeVisible();
        await expect(applicationsPage.getApplicationCard(applicationData.jobTitle)).toBeVisible();
    });

    test('should handle HTTP 500 server error gracefully when creating an application', async ({
        page,
        applicationsPage,
    }) => {
        const failedApp = buildApplicationData();

        // Intercept only POST requests to /api/applications and simulate a server failure
        await page.route('**/api/applications', async (route) => {
            if (route.request().method() === 'POST') {
                await route.fulfill({
                    status: 500,
                    contentType: 'application/json',
                    body: JSON.stringify({ error: 'Simulated Internal Server Error' }),
                });
            } else {
                await route.continue();
            }
        });

        // Use POM locators directly because createApplication() asserts modal closure on success
        await applicationsPage.newApplicationButton.click();
        await expect(applicationsPage.newApplicationHeading).toBeVisible();

        await applicationsPage.jobTitleInput.fill(failedApp.jobTitle);
        await applicationsPage.companySelect.selectOption({ index: failedApp.companyIndex ?? 1 });
        await applicationsPage.statusSelect.selectOption(failedApp.status ?? 'Applied');
        await applicationsPage.createApplicationButton.click();

        // Verify the failed application is not rendered on the board
        await expect(applicationsPage.getApplicationCard(failedApp.jobTitle)).toBeHidden();
    });

    test('should remain stable when initial applications fetch returns HTTP 503', async ({
        page,
    }) => {
        // Register the route BEFORE page.goto('/') so the initial GET request is intercepted
        await page.route('**/api/applications*', async (route) => {
            if (route.request().method() === 'GET') {
                await route.fulfill({
                    status: 503,
                    contentType: 'application/json',
                    body: JSON.stringify({ error: 'Service Temporarily Unavailable' }),
                });
            } else {
                await route.continue();
            }
        });

        await page.goto('/');

        // Verify the main workspace shell still renders without crashing to a blank screen
        await expect(page.getByRole('heading', { name: 'Applications' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'New Application' })).toBeVisible();
    });
});