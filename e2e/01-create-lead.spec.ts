import { test, expect } from '@playwright/test';

test('create lead 1', async ({ page }) => {
  await page.goto('http://localhost:3000/dashboard/marketing/leads');
  await page.getByRole('link', { name: 'ثبت لید' }).click();
  await expect(page).toHaveURL(/\/dashboard\/marketing\/leads\/create/);
  await page.locator('input[name="full_name"]').fill('علی رضایی');
  await page.locator('input[name="phone"]').fill('09121234567');
  await page.locator('input[name="email"]').fill('ali@example.com');
  await page.locator('textarea[name="initial_note"]').fill('یادداشت تست');
  await page.locator('#react-select-lead-organization-input').fill('سازمان تجسس دیجیتال');
  await page.locator('#react-select-lead-org-unit-input').click();
  await page.getByRole('option').nth(0).click();
  await page.locator('#react-select-lead-org-position-input').click();
  await page.getByRole('option').nth(0).click();
  await page.locator('#react-select-lead-source-input').click();
  await page.getByRole('option').nth(0).click();
  await page.locator('#react-select-lead-industry-input').click();
  await page.getByRole('option').nth(0).click();
  await page.locator('form').getByRole('button', { name: 'ثبت لید' }).click();
});

test('create lead 2', async ({ page }) => {
  await page.goto('http://localhost:3000/dashboard/marketing/leads');
  await page.getByRole('link', { name: 'ثبت لید' }).click();
  await expect(page).toHaveURL(/\/dashboard\/marketing\/leads\/create/);
  await page.locator('input[name="full_name"]').fill('مریم احمدی');
  await page.locator('input[name="phone"]').fill('09129876543');
  await page.locator('input[name="email"]').fill('maryam@example.com');
  await page.locator('textarea[name="initial_note"]').fill('یادداشت تست ۲');
  await page.locator('#react-select-lead-organization-input').fill('سازمان برنامه و بودجه');
  await page.locator('#react-select-lead-org-unit-input').click();
  await page.getByRole('option').nth(1).click();
  await page.locator('#react-select-lead-org-position-input').click();
  await page.getByRole('option').nth(1).click();
  await page.locator('#react-select-lead-source-input').click();
  await page.getByRole('option').nth(1).click();
  await page.locator('#react-select-lead-industry-input').click();
  await page.getByRole('option').nth(1).click();
  await page.locator('form').getByRole('button', { name: 'ثبت لید' }).click();
});

test('create lead 3', async ({ page }) => {
  await page.goto('http://localhost:3000/dashboard/marketing/leads');
  await page.getByRole('link', { name: 'ثبت لید' }).click();
  await expect(page).toHaveURL(/\/dashboard\/marketing\/leads\/create/);
  await page.locator('input[name="full_name"]').fill('رضا کریمی');
  await page.locator('input[name="phone"]').fill('09125554433');
  await page.locator('input[name="email"]').fill('reza@example.com');
  await page.locator('textarea[name="initial_note"]').fill('یادداشت تست ۳');
  await page.locator('#react-select-lead-organization-input').fill('سازمان سیا');
  await page.locator('#react-select-lead-org-unit-input').click();
  await page.getByRole('option').nth(2).click();
  await page.locator('#react-select-lead-org-position-input').click();
  await page.getByRole('option').nth(2).click();
  await page.locator('#react-select-lead-source-input').click();
  await page.getByRole('option').nth(2).click();
  await page.locator('#react-select-lead-industry-input').click();
  await page.getByRole('option').nth(2).click();
  await page.locator('form').getByRole('button', { name: 'ثبت لید' }).click();
});