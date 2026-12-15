import { test, expect } from '../fixtures/baseFixtures';
import { buildApplicationData } from '../utils/testDataFactory';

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

test.describe('Applications Board', { tag: '@regression' }, () => {
    test('should display the Applications workspace and all Kanban recruitment stages', async ({ applicationsPage }) => {
        await expect(applicationsPage.pageHeading).toBeVisible();
        await expect(applicationsPage.newApplicationButton).toBeVisible();

        for (const stage of KANBAN_STAGES) {
            await expect(applicationsPage.getStageHeading(stage)).toBeVisible();
        }
    });

    test('should allow a user to create a new job application and see it on the board', { tag: '@smoke' }, async ({ applicationsPage }) => {
        const applicationData = buildApplicationData();

        await applicationsPage.createApplication(applicationData);

        // Verify feedback toast and card visibility on the Kanban board
        await expect(applicationsPage.getCreatedNotification(applicationData.jobTitle)).toBeVisible();
        await expect(applicationsPage.getApplicationCard(applicationData.jobTitle)).toBeVisible();
    });

    test('should switch to List view, search an application, and update its status', async ({ applicationsPage }) => {
        const applicationData = buildApplicationData({ status: 'Applied' });

        // 1. Create an isolated application
        await applicationsPage.createApplication(applicationData);

        // 2. Switch to List view and locate the application row
        await applicationsPage.switchToListView();
        await applicationsPage.searchApplication(applicationData.jobTitle);

        const appRow = applicationsPage.getApplicationRow(applicationData.jobTitle);
        await expect(appRow).toBeVisible();
        await expect(appRow).toContainText('Applied');

        // 3. Edit status to Interview and verify the updated row
        await applicationsPage.updateApplicationStatus(applicationData.jobTitle, 'Interview');
        await expect(appRow).toContainText('Interview');
    });

    test('should delete an application from List view after confirming the dialog', async ({ applicationsPage }) => {
        const applicationData = buildApplicationData({ status: 'Saved' });

        // 1. Create an isolated application to delete
        await applicationsPage.createApplication(applicationData);

        // 2. Switch to List view and verify the row exists
        await applicationsPage.switchToListView();
        await applicationsPage.searchApplication(applicationData.jobTitle);

        const appRow = applicationsPage.getApplicationRow(applicationData.jobTitle);
        await expect(appRow).toBeVisible();

        // 3. Confirm native dialog and verify row removal
        await applicationsPage.deleteApplication(applicationData.jobTitle);
        await expect(appRow).toBeHidden();
    });
});