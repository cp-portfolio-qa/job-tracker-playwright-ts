# JobTracker — Playwright E2E Test Automation Framework

[![Playwright CI](https://github.com/cp-portfolio-qa/job-tracker-playwright-ts/actions/workflows/playwright-ci.yml/badge.svg)](https://github.com/cp-portfolio-qa/job-tracker-playwright-ts/actions/workflows/playwright-ci.yml)

End-to-end (E2E) UI test automation framework built with **Playwright** and **TypeScript** for the **JobTracker** web application. It validates authentication, Kanban/List workflows, document attachments (links and in-memory file uploads), internationalization, theming, analytics exports, admin user management, and network fault handling across **Chromium**, **Firefox**, and **WebKit**.

> **Note on the Target Application:** JobTracker is a **local-first** web application published under proprietary, **All Rights Reserved** terms strictly for non-commercial portfolio review (demonstrating agentic engineering with Spec-Driven Development). Because it is not deployed to a public URL, GitHub Actions runners cannot reach `http://localhost:3000`, so this CI pipeline runs in **validation-only mode** (strict dependency install, TypeScript type-checking, and Playwright test discovery with summary reports and artifacts). Full browser execution runs locally against a JobTracker instance.

---

## Tech Stack

- **Test Runner:** Playwright (`@playwright/test` `^1.65.2`)
- **Language:** TypeScript (`^7.0.2`, `strict: true`, `ES2022`, `moduleResolution: bundler`, `noEmit: true`)
- **Runtime:** Node.js 24 (verified on local `v24.20.0` and CI `v24.24.0`)
- **Environment Management:** `dotenv` (`^18.0.10`) and `@types/node` (`^26.6.11`)
- **CI/CD:** GitHub Actions (`actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7`)

---

## Project Structure

```text
job-tracker-playwright-ts/
├── .github/
│   └── workflows/
│       └── playwright-ci.yml          # Validation-only CI workflow (Node 24, summary, artifacts)
├── fixtures/
│   └── baseFixtures.ts                # Custom Playwright fixtures injecting Page Objects
├── helpers/
│   └── auth.ts                        # Shared authentication helpers
├── pages/
│   ├── AdminUsersPage.ts              # Admin portal user management POM
│   ├── ApplicationDocumentsPage.ts    # Documents tab (External Link & Upload File) POM
│   ├── ApplicationsPage.ts            # Kanban board, List view & application modals POM
│   ├── LoginPage.ts                   # Authentication screen POM
│   ├── SettingsPage.ts                # Companies catalog, Security & About POM
│   ├── StatisticsPage.ts              # KPI cards, analytics filters & CSV export POM
│   └── TopbarPage.ts                  # Language selector (EN/FR/ES) & theme toggle POM
├── tests/
│   ├── admin-users.spec.ts            # Admin user creation & short-password validation
│   ├── applications.spec.ts           # Kanban stages, CRUD, search, status update & delete
│   ├── auth.setup.ts                  # Setup project authenticating standard user & admin
│   ├── documents.spec.ts              # External link & in-memory file upload/delete flows
│   ├── login.spec.ts                  # Valid login & invalid credentials rejection
│   ├── network-interception.spec.ts   # HTTP 201 payload validation & 500/503 fault mocking
│   ├── preferences.spec.ts            # FR/ES/EN i18n & Dark/Light theme persistence
│   ├── settings-secondary.spec.ts     # Negative password check & About metadata view
│   ├── settings.spec.ts               # Companies catalog creation & filtering
│   └── statistics.spec.ts             # Analytics views, time filters & CSV download
├── utils/
│   └── testDataFactory.ts             # Dynamic unique test data generators
├── .env.example                       # Required environment variable keys template
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts               # Multi-browser config, retries, trace & SQLite-safe workers
└── tsconfig.json                      # Strict TypeScript checking configuration
```

---

## Architecture & Engineering Practices

- **Page Object Model (POM):** UI locators and actions are encapsulated in dedicated classes under `pages/`, keeping test specs readable and maintainable.
- **Custom Fixtures (`fixtures/baseFixtures.ts`):** Tests receive initialized Page Objects directly through Playwright's dependency injection instead of instantiating classes manually in every spec.
- **Authenticated State Reuse (`storageState`):** A dedicated `setup` project (`tests/auth.setup.ts`) authenticates the standard user and administrator before browser projects run, reusing `.auth/user.json` across `chromium`, `firefox`, and `webkit`.
- **SQLite-Safe Execution:** `workers: 1` is configured to prevent SQLite write-lock contention on the local-first backend.
- **Cross-Browser Matrix & Diagnostics:** Runs against `Desktop Chrome`, `Desktop Firefox`, and `Desktop Safari`, with `forbidOnly: !!process.env.CI`, `retries: process.env.CI ? 2 : 0`, HTML reporting, and `trace: 'on-first-retry'`.
- **In-Memory Uploads & Cleanup:** File upload tests use in-memory buffers via Playwright without storing binary fixtures in Git, and wrap assertions in `try / finally` blocks so test records are deleted even on failure.
- **Network Validation & Fault Injection:** Uses Playwright response inspection and route mocking to assert HTTP `201` payloads and verify graceful UI behavior under simulated `500` and `503` errors.

---

## Test Coverage Summary

Latest verified suite discovery and cross-browser `@regression` run: **71 tests in 10 files** (`2` setup tests + `23` spec tests across Chromium, Firefox, and WebKit).

| Suite Tag | Scope | Count |
| --- | --- | --- |
| `@smoke` | Setup auth + critical happy paths (`login`, `applications`, `settings`, `statistics`, `admin-users`) | **17 tests in 6 files** |
| `@regression` | Full suite across `setup`, `chromium`, `firefox`, and `webkit` | **71 tests in 10 files** |

| Spec File | Scenarios Covered |
| --- | --- |
| `auth.setup.ts` | Authenticates standard user and administrator accounts for session reuse |
| `login.spec.ts` | Valid sign-in (`@smoke`) and invalid credentials rejection |
| `applications.spec.ts` | Kanban workspace/stages, create (`@smoke`), List search & status update, confirmed delete |
| `documents.spec.ts` | Attach/delete external link; upload in-memory file, verify `Upload File` mode persistence & toggle, delete with cleanup |
| `settings.spec.ts` | Add company to catalog (`@smoke`) and filter companies by name |
| `settings-secondary.spec.ts` | Reject invalid current password in Security and verify license/contact notice in About |
| `preferences.spec.ts` | Switch FR/ES/EN labels & reload persistence; toggle Dark/Light theme (`localStorage`) & reload persistence |
| `statistics.spec.ts` | KPI summary cards, analytics sections & time filters (`@smoke`); CSV report download |
| `admin-users.spec.ts` | Create user & verify in table (`@smoke`); reject temporary password shorter than 8 characters |
| `network-interception.spec.ts` | Assert HTTP `201` JSON payload on create; handle HTTP `500` on create and HTTP `503` on initial fetch |

---

## Prerequisites

- **Node.js 24+** and **npm**
- A running local instance of **JobTracker** (defaults to `http://localhost:3000`) configured with a standard user account and an administrator account

---

## Setup

1. Clone the repository and install exact dependencies:
   ```bash
   git clone [https://github.com/cp-portfolio-qa/job-tracker-playwright-ts.git](https://github.com/cp-portfolio-qa/job-tracker-playwright-ts.git)
   cd job-tracker-playwright-ts
   npm ci
   ```

2. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

3. Create your local `.env` file from `.env.example` and fill in your local credentials:
   ```bash
   cp .env.example .env
   ```
   Required variables:
   - `BASE_URL` (defaults to `http://localhost:3000` if omitted)
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `USER_USERNAME`
   - `USER_PASSWORD`

   Local test account details and setup instructions for starting the backend belong in the **JobTracker** application repository rather than inside this framework's `.env.example`.

   > Never commit `.env` or `.auth/` — both are excluded by `.gitignore`.

---

## Running Tests Locally

| Command | Description |
| --- | --- |
| `npx tsc --noEmit` | Run strict static TypeScript type-checking without emitting files |
| `npm test` | Run all tests across Chromium, Firefox, and WebKit |
| `npm run test:smoke` | Run `@smoke` tests across all configured browsers |
| `npm run test:regression` | Run `@regression` tests across all configured browsers |
| `npm run test:chromium` | Run tests in Chromium only |
| `npm run test:firefox` | Run tests in Firefox only |
| `npm run test:webkit` | Run tests in WebKit only |
| `npm run test:ui` | Open Playwright interactive UI mode |
| `npm run test:headed` | Run tests with visible browser windows |
| `npm run report` | Open the generated HTML report |

### PowerShell Note for Tag Filtering

When passing `--grep` manually in Windows PowerShell, wrap tags in single quotes so `@` is not parsed as PowerShell splatting syntax:

```powershell
npx playwright test --grep '@smoke' --list
npx playwright test --grep '@regression' --list
```

*(Using `npm run test:smoke` and `npm run test:regression` avoids this issue automatically.)*

---

## Continuous Integration (GitHub Actions)

The workflow in `.github/workflows/playwright-ci.yml` runs on pushes to `main`, pull requests targeting `main`, and manual dispatches (`workflow_dispatch`), using read-only permissions (`contents: read`) and a 10-minute job timeout on `ubuntu-latest`:

1. Checks out the repository (`actions/checkout@v7`) and sets up Node.js `24` with `npm` caching (`actions/setup-node@v7`).
2. Installs dependencies reproducibly with `npm ci`.
3. Runs `npx tsc --noEmit` to catch type, fixture, or import errors.
4. Verifies Playwright test discovery (`--list`) for all tests, `@smoke`, and `@regression`.
5. Publishes a Markdown **Job Summary** (`$GITHUB_STEP_SUMMARY`) with the Node version, TypeScript outcome, and discovery counts even if a prior step fails (`if: always()`).
6. Uploads the discovery logs as the `playwright-discovery-reports` artifact (`actions/upload-artifact@v7`, retained for 7 days).

Because the JobTracker backend is local-first and not deployed to a public URL, browser execution against a live server is intentionally out of scope for CI. If JobTracker is later deployed to a staging environment, this workflow can be extended with a live E2E job powered by GitHub Secrets and HTML report artifacts.

---

## License

This Playwright test automation framework is licensed under the [MIT License](LICENSE). The **JobTracker** application itself is governed separately by its own proprietary (**All Rights Reserved**) license for non-commercial viewing only.