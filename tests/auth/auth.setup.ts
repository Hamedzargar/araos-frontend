import { test as setup, expect } from '@playwright/test';

const authFile = 'tests/.auth/user.json';

setup('authenticate', async ({ page }) => {
  // 1. Open the login page
  await page.goto('http://localhost:3000/login');

  // 2. Check if already redirected to dashboard
  const currentUrl = page.url();

  if (!currentUrl.includes('/dashboard')) {
    // 3. Enter credentials using your exact IDs
    await page.locator('#admin-email').fill('superadmin@ara.com'); 
    await page.locator('#admin-password').fill('852456');

    // 4. Click the login button
    await page.getByRole('button', { name: 'ورود' }).click();

    // 5. Wait for navigation to dashboard
    await page.waitForURL('**/dashboard**');
    await expect(page).toHaveURL(/.*dashboard/);
  }

  // 6. Save the authentication session to a file
  await page.context().storageState({ path: authFile });
});