// @ts-check
import { defineConfig } from 'astro/config';

// SITE_URL and SITE_BASE are set at launch (GitHub Pages user site vs. project site).
export default defineConfig({
  site: process.env.SITE_URL || 'https://kalinwall.github.io',
  base: (process.env.SITE_BASE || '/').replace(/\/?$/, '/'),
  trailingSlash: 'ignore',
});
