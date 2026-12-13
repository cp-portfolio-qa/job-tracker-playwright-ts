import { test as setup } from '@playwright/test';
import { signInAsAdmin, signInAsUser } from '../helpers/auth';

const userAuthFile = '.auth/user.json';
const adminAuthFile = '.auth/admin.json';

setup('authenticate as standard user', async ({ page }) => {
    await signInAsUser(page);
    await page.context().storageState({ path: userAuthFile });
});

setup('authenticate as administrator', async ({ page }) => {
    await signInAsAdmin(page);
    await page.context().storageState({ path: adminAuthFile });
});