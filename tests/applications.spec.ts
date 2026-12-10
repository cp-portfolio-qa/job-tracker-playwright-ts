import { test, expect } from '@playwright/test';
import { signInAsUser } from '../helpers/auth';
import { ApplicationsPage } from '../pages/ApplicationsPage';

const KANBAN_STAGES = [
    'Saved',
    'Applied',
    'Phone Screen / Email',
    'Interview',
    'Offer',
    'Accepted',
    'Rejected',
    'Withdrawn',
];

test.describe('Applications Board', () => {
    let applicationsPage: ApplicationsPage;

    // Authenticate and initialize the ApplicationsPage POM before each test
    test.beforeEach(async ({ page }) => {
        await signInAsUser(page);
        applicationsPage = new ApplicationsPage(page);
    });

    test('should display the Applications workspace and all Kanban recruitment stages', async () => {
        await expect(applicationsPage.pageHeading).toBeVisible();
        await expect(applicationsPage.newApplicationButton).toBeVisible();

        for (const stage of KANBAN_STAGES) {
            await expect(applicationsPage.getStageHeading(stage)).toBeVisible();
        }
    });

    test('should allow a user to create a new job application and see it on the board', async () => {
        const jobTitle = `QA Automation Engineer ${Date.now()}`;

        await applicationsPage.createApplication({
            jobTitle,
            companyIndex: 1,
            status: 'Applied',
            location: 'Longueuil, QC',
            salary: '$85k – $95k',
            score: '9',
            appliedDate: '2026-12-07',
            jobUrl: 'https://example.com/jobs/qa-playwright',
            notes: 'Created via Playwright E2E test',
        });

        // Verify feedback toast and card visibility on the Kanban board
        await expect(applicationsPage.getCreatedNotification(jobTitle)).toBeVisible();
        await expect(applicationsPage.getApplicationCard(jobTitle)).toBeVisible();
    });

    test('should switch to List view, search an application, and update its status', async () => {
        const jobTitle = `QA Edit Test ${Date.now()}`;

        // 1. Create an isolated application
        await applicationsPage.createApplication({
            jobTitle,
            status: 'Applied',
        });

        // 2. Switch to List view and locate the application row
        await applicationsPage.switchToListView();
        await applicationsPage.searchApplication(jobTitle);

        const appRow = applicationsPage.getApplicationRow(jobTitle);
        await expect(appRow).toBeVisible();
        await expect(appRow).toContainText('Applied');

        // 3. Edit status to Interview and verify the updated row
        await applicationsPage.updateApplicationStatus(jobTitle, 'Interview');
        await expect(appRow).toContainText('Interview');
    });

    test('should delete an application from List view after confirming the dialog', async () => {
        const jobTitle = `QA Delete Test ${Date.now()}`;

        // 1. Create an isolated application to delete
        await applicationsPage.createApplication({
            jobTitle,
            status: 'Saved',
        });

        // 2. Switch to List view and verify the row exists
        await applicationsPage.switchToListView();
        await applicationsPage.searchApplication(jobTitle);

        const appRow = applicationsPage.getApplicationRow(jobTitle);
        await expect(appRow).toBeVisible();

        // 3. Confirm native dialog and verify row removal
        await applicationsPage.deleteApplication(jobTitle);
        await expect(appRow).toBeHidden();
    });
});