import { test, expect } from '@playwright/test';
import { signInAsUser } from '../helpers/auth';
import { StatisticsPage } from '../pages/StatisticsPage';

test.describe('Statistics & Analytics Dashboard', () => {
    let statisticsPage: StatisticsPage;

    test.beforeEach(async ({ page }) => {
        await signInAsUser(page);
        statisticsPage = new StatisticsPage(page);
        await statisticsPage.goto();
    });

    test('should display KPI summary cards, analytics sections, and switch time filters', async () => {
        // 1. Verify the 4 main KPI summary cards
        await expect(statisticsPage.totalApplicationsCard).toBeVisible();
        await expect(statisticsPage.activeProcessesCard).toBeVisible();
        await expect(statisticsPage.interviewRateCard).toBeVisible();
        await expect(statisticsPage.offersAvgScoreCard).toBeVisible();

        // 2. Verify all analytics chart and breakdown sections
        await expect(statisticsPage.pipelineByStatusSection).toBeVisible();
        await expect(statisticsPage.applicationsOverTimeSection).toBeVisible();
        await expect(statisticsPage.byJobCategorySection).toBeVisible();
        await expect(statisticsPage.workModeLocationsSection).toBeVisible();
        await expect(statisticsPage.topIndustriesCompaniesSection).toBeVisible();

        // 3. Switch across time range filters and confirm the dashboard stays rendered
        await statisticsPage.selectTimeFilter('Last 30 days');
        await expect(statisticsPage.totalApplicationsCard).toBeVisible();

        await statisticsPage.selectTimeFilter('Last 90 days');
        await expect(statisticsPage.totalApplicationsCard).toBeVisible();

        await statisticsPage.selectTimeFilter('All time');
        await expect(statisticsPage.totalApplicationsCard).toBeVisible();
    });

    test('should download a CSV report when clicking Export CSV', async () => {
        const download = await statisticsPage.exportCsv();
        expect(download.suggestedFilename()).toMatch(/\.csv$/i);
    });
});