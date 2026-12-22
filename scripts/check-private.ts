import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { patterns } from './patterns';
import { site } from '../src/config/site';

export type Hit = { term: string; index: number };

// The guard's own patterns and test fixtures contain example matches by design.
export const guardFiles = ['scripts/patterns.ts', 'tests/unit/check-private.test.ts'];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Emails that may appear: the published contact and tooling/bot addresses in lockfiles and history.
const allowedEmails = new Set([site.contactEmail.toLowerCase()]);
const allowedEmailSuffix = '@users.noreply.github.com';

export function findPrivate(text: string, terms: string[]): Hit[] {
  const hits: Hit[] = [];
  terms.forEach((term, i) => {
    const re = new RegExp(`(?<![\\w])${escape(term.trim())}(?![\\w])`, 'gi');
    for (const m of text.matchAll(re)) hits.push({ term: `private-term-${i + 1}`, index: m.index ?? 0 });
  });
  for (const { name, regex } of patterns) {
    for (const m of text.matchAll(regex)) {
      if (name === 'email') {
        const email = m[0].toLowerCase();
        if (allowedEmails.has(email) || email.endsWith(allowedEmailSuffix)) continue;
      }
      hits.push({ term: name, index: m.index ?? 0 });
    }
  }
  return hits.sort((a, b) => a.index - b.index);
}

function loadTerms(): string[] {
  const path = process.env.PRIVATE_TERMS_FILE;
  if (!path || !existsSync(path)) {
    console.error('private term list missing: set PRIVATE_TERMS_FILE to the list outside the repo');
    process.exit(1);
  }
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

function historyRange(): string {
  try {
    execSync('git rev-parse --verify --quiet origin/main', { stdio: 'ignore' });
    return 'origin/main..HEAD';
  } catch {
    return 'HEAD';
  }
}

function main() {
  const terms = loadTerms();
  const sh = (cmd: string) => execSync(cmd, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const problems: string[] = [];

  for (const file of sh('git ls-files').split('\n').filter(Boolean)) {
    if (!existsSync(file) || guardFiles.includes(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const hit of findPrivate(text, terms)) problems.push(`${file}: ${hit.term}`);
  }

  const exclude = guardFiles.map((f) => `':(exclude)${f}'`).join(' ');
  const history = sh(`git log -p --format=%n ${historyRange()} -- . ${exclude}`);
  for (const hit of findPrivate(history, terms)) problems.push(`commit history: ${hit.term}`);

  if (problems.length) {
    console.error(`Private content found (${problems.length}):\n` + [...new Set(problems)].join('\n'));
    process.exit(1);
  }
  console.log('check-private: clean');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
