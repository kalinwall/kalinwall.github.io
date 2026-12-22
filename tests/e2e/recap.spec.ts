import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('meeting recap demo', () => {
  test('turns a sample call into tasks and a gated email', async ({ page }) => {
    await page.goto('/demos/meeting-recap/');
    await page.waitForLoadState('networkidle');
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));

    await page.getByRole('radio', { name: /Agency weekly sync/ }).check();
    await page.getByRole('button', { name: /build the recap/i }).click();

    await expect(page.locator('.tasks-table tbody tr')).toHaveCount(4);
    await expect(page.locator('.email-draft')).toContainText('Recap and next steps');

    await expect(page.locator('.gate-status')).toHaveAttribute('role', 'status');
    const send = page.getByRole('button', { name: /^send/i });
    await expect(send).toBeDisabled();
    await page.getByRole('button', { name: /approve/i }).click();
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.locator('.gate-status')).toHaveText(/Sent \(simulated\)/);
    expect(requests).toEqual([]);
  });

  test('explains an empty paste instead of failing', async ({ page }) => {
    await page.goto('/demos/meeting-recap/');
    await page.getByRole('radio', { name: /paste your own/i }).check();
    await page.getByLabel(/transcript/i).fill('');
    await page.getByRole('button', { name: /build the recap/i }).click();
    await expect(page.getByRole('status')).toContainText(/no action items found/i);
    await expect(page.locator('.tasks-table')).toHaveCount(0);
  });

  test('links back to the capabilities it proves', async ({ page }) => {
    await page.goto('/demos/meeting-recap/');
    const hrefs = await page.locator('main a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    for (const slug of ['skills-automation', 'guardrails-testing', 'custom-integrations']) {
      expect(hrefs).toContain(`/work/${slug}/`);
    }
  });

  test('has no accessibility violations before or after a recap', async ({ page }) => {
    await page.goto('/demos/meeting-recap/');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('button', { name: /build the recap/i }).click();
    await expect(page.locator('.email-draft')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});
