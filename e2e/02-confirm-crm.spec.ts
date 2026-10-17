import { test, expect, Page } from '@playwright/test';

test.setTimeout(120_000);

// ---------- helpers ----------

async function selectReactOption(
  page: Page,
  instanceId: string,
  optionIndex: number,
) {
  await page.locator(`#react-select-${instanceId}-input`).click();
  const option = page.getByRole('option').nth(optionIndex);
  await option.waitFor({ state: 'visible' });
  await option.click();
}

async function selectStateAndCity(
  page: Page,
  index: number,
  stateOptionIndex = 0,
  cityOptionIndex = 0,
) {
  await selectReactOption(page, `addr-state-${index}`, stateOptionIndex);
  await page.locator(`#react-select-addr-city-${index}-input`).click();
  const cityOption = page.getByRole('option').nth(cityOptionIndex);
  await cityOption.waitFor({ state: 'visible', timeout: 10_000 });
  await cityOption.click();
}

async function fillAddressRow(
  page: Page,
  index: number,
  data: {
    address_name: string;
    postal_code: string;
    phone_number?: string;
    address_detail: string;
  },
  stateOptionIndex = 0,
  cityOptionIndex = 0,
) {
  await page.locator(`input[name="addresses.${index}.address_name"]`).fill(data.address_name);
  await selectStateAndCity(page, index, stateOptionIndex, cityOptionIndex);
  await page.locator(`input[name="addresses.${index}.postal_code"]`).fill(data.postal_code);

  if (data.phone_number) {
    await page.locator(`input[name="addresses.${index}.phone_number"]`).fill(data.phone_number);
  }

  await page.locator(`input[name="addresses.${index}.address_detail"]`).fill(data.address_detail);
}

async function fillBasicStep(page: Page, uniqueId: string, industryIndex = 0) {
  await page.locator('#customer-legal-name').fill(`شرکت آزمون حقوقی ${uniqueId}`);
  await page.locator('#customer-trade-name').fill(`آزمون ${uniqueId}`);
  await selectReactOption(page, 'customer-industry', industryIndex);
  await page.locator('#customer-work-area').fill('حوزه تست');
  
  await page.locator('#customer-national-id').fill(`10${uniqueId.slice(-8)}`);
  await page.locator('#customer-sepidar-code').fill(`SEP-${uniqueId}`);
  await page.locator('#customer-economic-code').fill(`ECO-${uniqueId}`);
  await page.locator('#customer-employees').fill('25');
}

async function ensureRelationsStepHasARow(page: Page) {
  const rowExists = (await page.locator('input[name="relations.0.full_name"]').count()) > 0;
  if (!rowExists) {
    await page.getByRole('button', { name: 'افزودن رابطه' }).click();
  }

  const nameInput = page.locator('input[name="relations.0.full_name"]');
  if (!(await nameInput.inputValue())) await nameInput.fill('رابط پیش‌فرض');

  const phoneInput = page.locator('input[name="relations.0.phone"]');
  if (!(await phoneInput.inputValue())) await phoneInput.fill('09120000000');

  const unitContainer = page.locator('#react-select-rel-unit-0-input').locator('xpath=ancestor::div[contains(@class,"css-b62m3t-container")]');
  if ((await unitContainer.locator('[class*="-singleValue"]').count()) === 0) {
    await selectReactOption(page, 'rel-unit-0', 0);
  }

  const positionContainer = page.locator('#react-select-rel-position-0-input').locator('xpath=ancestor::div[contains(@class,"css-b62m3t-container")]');
  if ((await positionContainer.locator('[class*="-singleValue"]').count()) === 0) {
    await selectReactOption(page, 'rel-position-0', 0);
  }
}

async function clickSaveAndWait(page: Page) {
  await page.getByRole('button', { name: 'ذخیره' }).click();

  try {
    await expect(page).toHaveURL(/\/dashboard\/crm\/customers$/, { timeout: 10000 });
  } catch (error) {
    console.error('\n❌ SAVE FAILED — The form did not navigate. Searching for hidden validation errors...');

    const errors = await page.locator('.text-red-500, .text-red-600, .text-danger, [role="alert"]').allTextContents();
    const toastErrors = await page.locator('.Toastify__toast-body').allTextContents();
    
    if (errors.filter(Boolean).length > 0) {
      console.error('🛑 Errors on current step:', errors.filter(Boolean));
    } else if (toastErrors.filter(Boolean).length > 0) {
      console.error('🛑 API Error Toast:', toastErrors.filter(Boolean));
    } else {
      console.error('No errors on Step 3. Checking Step 2...');
      await page.getByRole('button', { name: /آدرس/ }).first().click();
      const step2Errors = await page.locator('.text-red-500, .text-red-600, .text-danger, [role="alert"]').allTextContents();
      
      if (step2Errors.filter(Boolean).length > 0) {
        console.error('🛑 Errors on Step 2:', step2Errors.filter(Boolean));
      } else {
        console.error('No errors on Step 2. Checking Step 1...');
        await page.getByRole('button', { name: /اطلاعات پایه/ }).first().click();
        const step1Errors = await page.locator('.text-red-500, .text-red-600, .text-danger, [role="alert"]').allTextContents();
        console.error('🛑 Errors on Step 1:', step1Errors.filter(Boolean));
      }
    }
    
    throw new Error(`Save blocked. See console output above for exact fields.`);
  }
}

// ---------- the test ----------

test('ثبت شرکت for every customer row (showroom + site + fast track)', async ({ page }) => {
  const testRunId = Date.now().toString().slice(-6); 

  await page.goto('http://localhost:3000/dashboard/crm/customers');
  await expect(page).toHaveURL(/\/dashboard\/crm\/customers$/);
  await expect(page.getByRole('heading', { name: 'همه مشتریان' })).toBeVisible();

  // Wait for React Query to fetch and render the actual data
  const profileLink = page.getByRole('link', { name: 'پروفایل' }).first();
  await expect(profileLink).toBeVisible({ timeout: 20000 });

  // Snapshot the hrefs using the accessible link role (ignoring table structures)
  const editHrefs = await page
    .getByRole('link', { name: 'ثبت شرکت' })
    .evaluateAll((links) => links.map((l) => (l as HTMLAnchorElement).getAttribute('href')!));

  // Diagnostic check if 0 found
  const dataRowCount = await page.getByRole('link', { name: 'پروفایل' }).count();
  const actionLabels = await page.getByRole('link').evaluateAll((ls) => ls.map((l) => l.textContent?.trim()));

  expect(
    editHrefs.length,
    `expected ≥1 unapproved customer; found ${editHrefs.length}. dataRows=${dataRowCount}, action links=${JSON.stringify(actionLabels)}`,
  ).toBeGreaterThan(0);

  for (let i = 0; i < editHrefs.length; i++) {
    const href = editHrefs[i];
    const uniqueId = `${testRunId}${i}`;

    await page.goto(`http://localhost:3000${href}`);
    await expect(page).toHaveURL(/\/dashboard\/crm\/customers\/\d+\/edit/);

    // Step 1
    await fillBasicStep(page, uniqueId, 0);
    await page.getByRole('button', { name: 'مرحله بعد' }).click();

    // Step 2
    await page.getByRole('button', { name: 'افزودن آدرس' }).click();
    await fillAddressRow(page, 0, {
      address_name: 'ویزیت شوروم',
      postal_code: '1111111111',
      phone_number: '02112345678',
      address_detail: 'تهران، خیابان شوروم، پلاک ۱',
    });

    await page.getByRole('button', { name: 'افزودن آدرس' }).click();
    await fillAddressRow(page, 1, {
      address_name: 'بازدید سایت',
      postal_code: '2222222222',
      phone_number: '02187654321',
      address_detail: 'تهران، سایت پروژه، پلاک ۲',
    });

    await page.getByRole('button', { name: 'مرحله بعد' }).click();

    // Step 3
    await ensureRelationsStepHasARow(page);
    await clickSaveAndWait(page);
  }
});