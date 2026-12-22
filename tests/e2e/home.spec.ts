import { test, expect } from '@playwright/test';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { display } from '../../src/data/numbers';

const htmlFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });

test.describe('home page', () => {
  // The two subpath builds share Astro's cache; run this file's tests one at a time.
  test.describe.configure({ mode: 'serial' });
  test('hero carries the tagline and the single-source numbers', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText(/AI operations/i);
    const outcome = page.locator('.piece-outcome');
    for (const v of [display.monthlyBefore, display.monthlyNow, display.yearly]) await expect(outcome).toContainText(v);
  });

  test('lists twelve capability cards in order, each linking to a live page', async ({ page, request }) => {
    await page.goto('/');
    const cards = page.locator('#work li a');
    await expect(cards).toHaveCount(12);
    for (const href of await cards.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      expect((await request.get(href)).status()).toBe(200);
    }
  });

  test('links to both demos', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page.locator('#demos a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(expect.arrayContaining(['/demos/red-flags/', '/demos/meeting-recap/']));
  });

  test('names the employer exactly once across the built site', () => {
    const all = htmlFiles('dist').map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(all.match(/Disruptive/g) ?? []).toHaveLength(1);
    expect(all.match(/Disruptive Advertising/g) ?? []).toHaveLength(1);
  });

  for (const [i, configured] of ['/kalinwall-ai-ops/', '/kalinwall-ai-ops'].entries()) test(`every internal link and asset resolves when served from subpath ${configured}`, () => {
    const base = '/kalinwall-ai-ops/';
    const out = `dist-sub-${i}`;
    execSync(`npx astro build --outDir ${out}`, { env: { ...process.env, SITE_BASE: configured }, stdio: 'ignore' });
    const broken: string[] = [];
    for (const file of htmlFiles(out)) {
      const html = readFileSync(file, 'utf8');
      for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
        if (!url.startsWith(base)) { broken.push(`${file}: ${url}`); continue; }
        const rel = url.slice(base.length);
        const target = join(out, rel);
        const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
        if (!ok && rel !== '') broken.push(`${file}: ${url}`);
      }
    }
    expect(broken).toEqual([]);
  });
});
