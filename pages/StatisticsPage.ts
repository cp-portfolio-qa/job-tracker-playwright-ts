import { expect, type Download, type Locator, type Page } from '@playwright/test';

export type TimeRangeFilter = 'Last 30 days' | 'Last 90 days' | 'All time';

export class StatisticsPage {
    readonly page: Page;

    // Navigation & dashboard header
    readonly statisticsNavButton: Locator;
    readonly pageHeading: Locator;

    // 4 main KPI summary cards
    readonly totalApplicationsCard: Locator;
    readonly activeProcessesCard: Locator;
    readonly interviewRateCard: Locator;
    readonly offersAvgScoreCard: Locator;

    // 5 analytics breakdown sections
    readonly pipelineByStatusSection: Locator;
    readonly applicationsOverTimeSection: Locator;
    readonly byJobCategorySection: Locator;
    readonly workModeLocationsSection: Locator;
    readonly topIndustriesCompaniesSection: Locator;

    // Time range filter controls & CSV export
    readonly last30DaysButton: Locator;
    readonly last90DaysButton: Locator;
    readonly allTimeButton: Locator;
    readonly exportCsvButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.statisticsNavButton = page.getByRole('button', { name: 'Statistics', exact: true });
        this.pageHeading = page.getByRole('heading', { name: 'Statistics & Analytics' });

        this.totalApplicationsCard = page.getByText('TOTAL APPLICATIONS');
        this.activeProcessesCard = page.getByText('ACTIVE PROCESSES');
        this.interviewRateCard = page.getByText('INTERVIEW RATE');
        this.offersAvgScoreCard = page.getByText('OFFERS & AVG SCORE');

        this.pipelineByStatusSection = page.getByText('Pipeline by Status');
        this.applicationsOverTimeSection = page.getByText('Applications Over Time');
        this.byJobCategorySection = page.getByText('By Job Category');
        this.workModeLocationsSection = page.getByText('Work Mode & Top Locations');
        this.topIndustriesCompaniesSection = page.getByText('Top Industries & Companies');

        this.last30DaysButton = page.getByRole('button', { name: 'Last 30 days' });
        this.last90DaysButton = page.getByRole('button', { name: 'Last 90 days' });
        this.allTimeButton = page.getByRole('button', { name: 'All time' });
        this.exportCsvButton = page.getByRole('button', { name: 'Export CSV' });
    }

    // Navigate to the Statistics & Analytics dashboard
    async goto(): Promise<void> {
        await this.statisticsNavButton.click();
        await expect(this.pageHeading).toBeVisible();
    }

    // Switch between dashboard time range filters
    async selectTimeFilter(range: TimeRangeFilter): Promise<void> {
        if (range === 'Last 30 days') {
            await this.last30DaysButton.click();
        } else if (range === 'Last 90 days') {
            await this.last90DaysButton.click();
        } else {
            await this.allTimeButton.click();
        }
    }

    // Register the download listener BEFORE clicking Export CSV and return the Download object
    async exportCsv(): Promise<Download> {
        const downloadPromise = this.page.waitForEvent('download');
        await this.exportCsvButton.click();
        return await downloadPromise;
    }
}