import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'src/content/capabilities';
const expectedFiles = [
  '01-org-governance.md',
  '02-custom-mcp-servers.md',
  '03-custom-integrations.md',
  '04-google-cloud-auth.md',
  '05-skills-automation.md',
  '06-agents.md',
  '07-expert-judgment.md',
  '08-guardrails-testing.md',
  '09-multi-instance.md',
  '10-dashboards-reporting.md',
  '11-creative-ops.md',
  '12-team-enablement.md',
];

const read = (f: string) => readFileSync(join(dir, f), 'utf8');
const frontmatter = (text: string) => text.split('---')[1] ?? '';
const body = (text: string) => text.split('---').slice(2).join('---');
const field = (fm: string, key: string) => fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]?.trim().replace(/^"|"$/g, '');

describe('capability case studies', () => {
  it('has exactly the twelve planned files', () => {
    expect(readdirSync(dir).filter((f) => f.endsWith('.md')).sort()).toEqual(expectedFiles);
  });

  it('numbers them 1 to 12 in file order', () => {
    expect(expectedFiles.map((f) => Number(field(frontmatter(read(f)), 'order')))).toEqual(
      Array.from({ length: 12 }, (_, i) => i + 1),
    );
  });

  it.each(expectedFiles)('%s has the four sections in order', (f) => {
    const headings = [...body(read(f)).matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
    expect(headings).toEqual(['Problem', "How it's built", 'Safeguards', 'Results']);
  });

  it.each(expectedFiles)('%s keeps its summary to 160 characters', (f) => {
    const summary = field(frontmatter(read(f)), 'summary') ?? '';
    expect(summary.length).toBeGreaterThan(0);
    expect(summary.length).toBeLessThanOrEqual(160);
  });

  it.each(expectedFiles)('%s never names the employer', (f) => {
    expect(read(f)).not.toMatch(/disruptive/i);
  });
});
