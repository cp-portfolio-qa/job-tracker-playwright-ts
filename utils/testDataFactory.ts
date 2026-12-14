import { type ApplicationFormData } from "../pages/ApplicationsPage";
import { type CompanyFormData } from "../pages/SettingsPage";
import { type UserFormData } from "../pages/AdminUsersPage";

// Generate a collision-resistant unique suffix combining timestamp and random characters
export function generateUniqueId(): string {
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    return `${Date.now()}-${randomSuffix}`;
}

// Build valid default payload for creating a job application, allowing field everrides
export function buildApplicationData(
    overrides: Partial<ApplicationFormData> = {}
): ApplicationFormData {
    const uniqueId = generateUniqueId();

    return {
        jobTitle: `QA Automation Engineer ${uniqueId}`,
        companyIndex: 1,
        status: 'Applied',
        location: 'Longueuil, QC',
        salary: '$85k – $95k',
        score: '9',
        appliedDate: '2026-12-07',
        jobUrl: 'https://example.com/jobs/qa-playwright',
        notes: 'Created via Playwright E2E test',
        ...overrides,
    };
}

// Build valid default payload for adding a company to the Settings catalog
export function buildCompanyData(
    overrides: Partial<CompanyFormData> = {}
): CompanyFormData {
    const uniqueId = generateUniqueId();

    return {
        name: `QA Corp ${uniqueId}`,
        website: 'https://qacorp.example.com',
        industry: 'Quality Assurance',
        location: 'Montreal, QC',
        notes: 'Playwright + TypeScript',
        ...overrides,
    };
}

// Build valid default payload for creating a user account in Admin User Management
export function buildUserData(
    overrides: Partial<UserFormData> = {}
): UserFormData {
    const uniqueId = generateUniqueId();

    return {
        username: `qa.user.${uniqueId}`,
        password: 'TempPass123!',
        role: 'User',
        gender: 'Not specified',
        firstName: 'QA',
        lastName: 'Automation',
        email: `qa.user.${uniqueId}@example.com`,
        phone: '+1 555-0199',
        ...overrides,
    };
}

