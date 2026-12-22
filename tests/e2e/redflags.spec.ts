import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('red-flag scanner demo', () => {
  test('runs by keyboard and shows flags with reasons', async ({ page }) => {
    await page.goto('/demos/red-flags/');
    await page.waitForLoadState('networkidle');
    const northpeak = page.getByRole('radio', { name: /Northpeak Outdoor/ });
    await northpeak.focus();
    await page.keyboard.press('Space');
    await expect(northpeak).toBeChecked();

    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));

    await page.getByRole('button', { name: /run the scan/i }).focus();
    await page.keyboard.press('Enter');

    const log = page.getByRole('status');
    await expect(log).toContainText('flags raised');
    const text = (await log.innerText()).toLowerCase();
    expect(text.indexOf('pulled')).toBeLessThan(text.indexOf('rules applied'));
    expect(text.indexOf('rules applied')).toBeLessThan(text.indexOf('flags raised'));

    const flags = page.locator('.flag');
    await expect(flags).toHaveCount(2);
    for (const f of await flags.all()) {
      await expect(f.locator('h3')).not.toBeEmpty();
      await expect(f.locator('.finding')).not.toBeEmpty();
      await expect(f.locator('.action')).not.toBeEmpty();
    }
    await expect(page.locator('.pass')).toHaveCount(4);
    expect(requests).toEqual([]);
  });

  test('links back to the capabilities it proves', async ({ page }) => {
    await page.goto('/demos/red-flags/');
    const hrefs = await page.locator('main a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toContain('/work/expert-judgment/');
    expect(hrefs).toContain('/work/guardrails-testing/');
  });

  test('has no accessibility violations before or after a scan', async ({ page }) => {
    await page.goto('/demos/red-flags/');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('radio', { name: /Harbor Coffee/ }).check();
    await page.getByRole('button', { name: /run the scan/i }).click();
    await expect(page.getByRole('status')).toContainText('flags raised');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});
