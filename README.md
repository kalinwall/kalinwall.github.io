# kalinwall.github.io

Portfolio site for **Kalin Wall · AI Operations for Marketing Teams**: twelve case studies of AI systems built for a marketing team, plus two live demos that run entirely in the browser on fictional data.

## Stack

- [Astro](https://astro.build) static site, TypeScript strict
- Case studies are a Markdown content collection (`src/content/capabilities/`)
- Demos are plain TypeScript engines with thin UI scripts (`src/demos/`); they make no network requests
- Every figure on the site comes from one file, `src/data/numbers.ts`
- Type: Figtree (SIL Open Font License, `public/fonts/OFL-Figtree.txt`)

## Develop

```sh
npm install
npm run dev
```

## Test

```sh
npm test               # unit tests (Vitest): numbers, demo engines, content rules, privacy guard
npm run test:e2e       # page tests (Playwright, uses installed Chrome): pages, demos, accessibility (axe)
```

## Privacy guard

A pre-push hook (`scripts/check-private.ts`) scans tracked files, commit history, messages and author
identities for private terms, credentials and personal email addresses. Its list of private terms lives
outside this repository and is passed in with `PRIVATE_TERMS_FILE`.

## Deploy

Pushing to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`.
`SITE_URL` and `SITE_BASE` come from the repository's Actions variables.
