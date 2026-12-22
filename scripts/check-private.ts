import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { patterns } from './patterns';
import { site } from '../src/config/site';

export type Hit = { term: string; index: number };

// The guard's own patterns and test fixtures contain example matches by design.
export const guardFiles = ['scripts/patterns.ts', 'tests/unit/check-private.test.ts', 'tests/unit/check-private-cli.test.ts'];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Emails that may appear: the published contact and tooling/bot addresses in lockfiles and history.
const allowedEmails = new Set([site.contactEmail.toLowerCase()]);
const allowedEmailSuffix = '@users.noreply.github.com';
// Reserved example domains (RFC 2606) are never real addresses.
const exampleDomain = /@(?:[\w-]+\.)*example(?:\.(?:com|org|net))?$/;

const ALNUM = /[A-Za-z0-9]/;
const SEP = "[\\s_.'\u2019-]*";

// Multi-word terms also match hyphenated, underscored, joined and apostrophe forms
// (acme-widgets, acmewidgets.com, @acmewidgets). Boundaries use letters and digits only,
// so a term before an underscore still matches.
export function termRegex(term: string): RegExp {
  const t = term.trim();
  const words = t.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const multiWord = words.length > 1 && ALNUM.test(t[0]) && ALNUM.test(t[t.length - 1]);
  const body = multiWord ? words.map(escape).join(SEP) : escape(t);
  const lead = ALNUM.test(t[0]) ? '(?<![A-Za-z0-9])' : '';
  const trail = ALNUM.test(t[t.length - 1]) ? '(?![A-Za-z0-9])' : '';
  return new RegExp(`${lead}${body}${trail}`, 'gi');
}

export function findPrivate(text: string, terms: string[], opts: { skipPatterns?: boolean } = {}): Hit[] {
  const hits: Hit[] = [];
  terms.forEach((term, i) => {
    for (const m of text.matchAll(termRegex(term))) hits.push({ term: `private-term-${i + 1}`, index: m.index ?? 0 });
  });
  if (!opts.skipPatterns) {
    for (const { name, regex } of patterns) {
      for (const m of text.matchAll(regex)) {
        if (name === 'email') {
          const email = m[0].toLowerCase();
          if (allowedEmails.has(email) || email.endsWith(allowedEmailSuffix) || exampleDomain.test(email)) continue;
        }
        hits.push({ term: name, index: m.index ?? 0 });
      }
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
    if (!existsSync(file)) continue;
    const bytes = readFileSync(file);
    // Binary files (images, fonts) are skipped, the way git diff treats them: a NUL byte near the start.
    if (bytes.subarray(0, 8000).includes(0)) continue;
    const text = bytes.toString('utf8');
    // Guard files hold example pattern matches by design; private terms still apply to them.
    const skipPatterns = guardFiles.includes(file);
    for (const hit of findPrivate(text, terms, { skipPatterns })) problems.push(`${file}: ${hit.term}`);
  }

  const range = historyRange();
  const hasCommits = (() => { try { sh('git rev-parse --verify --quiet HEAD'); return true; } catch { return false; } })();
  if (hasCommits) {
    // Author, committer and message of every commit.
    const meta = sh(`git log --format='%an <%ae>%n%cn <%ce>%n%B' ${range}`);
    for (const hit of findPrivate(meta, terms)) problems.push(`commit metadata: ${hit.term}`);
    const exclude = guardFiles.map((f) => `':(exclude)${f}'`).join(' ');
    const history = sh(`git log -p -m --format=%n ${range} -- . ${exclude}`);
    for (const hit of findPrivate(history, terms)) problems.push(`commit history: ${hit.term}`);
    const guardHistory = sh(`git log -p -m --format=%n ${range} -- ${guardFiles.join(' ')}`);
    for (const hit of findPrivate(guardHistory, terms, { skipPatterns: true })) problems.push(`commit history (guard files): ${hit.term}`);
  }

  if (problems.length) {
    console.error(`Private content found (${problems.length}):\n` + [...new Set(problems)].join('\n'));
    process.exit(1);
  }
  console.log('check-private: clean');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
