import { test, expect } from '@playwright/test';
import { site } from '../../src/config/site';

const isContact = (href: string | null) =>
  !!href && (href.startsWith('mailto:') || href === site.linkedinUrl);

test('home has brand and quiet contact', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(new RegExp(site.name));

  const headerHrefs = await page.locator('nav[aria-label="Primary"] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(headerHrefs.filter(isContact)).toHaveLength(1);

  const footerHrefs = await page.locator('footer a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(footerHrefs.some((h) => h?.startsWith('mailto:'))).toBe(true);
  expect(footerHrefs).toContain(site.linkedinUrl);

  await expect(page.getByText(/book a call|schedule a call/i)).toHaveCount(0);
});
