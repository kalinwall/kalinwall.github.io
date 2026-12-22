import { describe, it, expect } from 'vitest';
import { findPrivate } from '../../scripts/check-private';
import { site } from '../../src/config/site';

const terms = ['acme widgets'];
const names = (text: string) => findPrivate(text, terms).map((h) => h.term);

describe('findPrivate', () => {
  it('flags a private term case-insensitively', () => {
    expect(names('Acme Widgets ROAS fell')).toEqual(['private-term-1']);
  });

  it('matches whole words only', () => {
    expect(names('acmewidgetsco')).toEqual([]);
  });

  it('flags a Google Cloud project ID shape', () => {
    expect(names('project alpha-beta-123456-p3 here')).toEqual(['gcp-project-id']);
  });

  it('flags a GitHub OAuth token', () => {
    expect(names(`token gho_${'a1B2c3D4e5F6'.repeat(2)}`)).toEqual(['github-token']);
  });

  it('allows the published contact email', () => {
    expect(names(`write to ${site.contactEmail}`)).toEqual([]);
  });

  it('flags any other email address', () => {
    expect(names('ask someone@agency.com')).toEqual(['email']);
  });

  it('flags pay-status wording', () => {
    expect(names('done pro bono')).toEqual(['pay-status']);
  });

  it('does not flag ordinary hyphenated words that contain "sk-"', () => {
    expect(names('disk-usage-reporter-for-large-folders')).toEqual([]);
  });

  it('reports the index of each hit', () => {
    expect(findPrivate('xx Acme Widgets', terms)[0].index).toBe(3);
  });
});

describe('guard files', () => {
  it('exempts only the guard\'s own pattern and fixture files', async () => {
    const { guardFiles } = await import('../../scripts/check-private');
    expect(guardFiles).toEqual(['scripts/patterns.ts', 'tests/unit/check-private.test.ts', 'tests/unit/check-private-cli.test.ts']);
  });
});

describe('term variants and boundaries', () => {
  it.each(['acme-widgets', 'acmewidgets.com', '@acmewidgets', 'acme_widgets_report.csv', 'ACME  WIDGETS'])('flags the variant %j', (text) => {
    expect(names(text)).toContain('private-term-1');
  });

  it('flags a term that ends in a symbol when text follows it', () => {
    expect(findPrivate('send to jdoe@corp', ['jdoe@']).map((h) => h.term)).toContain('private-term-1');
  });

  it('does not turn a symbol-ending term into a bare word', () => {
    expect(findPrivate('Weekly reports data', ['reports@']).map((h) => h.term)).toEqual([]);
  });

  it('matches apostrophe variants of a multi-word term', () => {
    for (const text of ["Bobs Diner", "Bob's Diner", 'bobsdiner']) {
      expect(findPrivate(text, ["Bob's Diner"]).length).toBeGreaterThan(0);
    }
  });

  it('can skip patterns but never private terms', () => {
    const hits = findPrivate('acme widgets and pro bono', terms, { skipPatterns: true }).map((h) => h.term);
    expect(hits).toEqual(['private-term-1']);
  });
});

describe('reserved example domains', () => {
  it.each(['PLACEHOLDER@example.com', 'someone@test.example.org', 'a@b.example'])('does not flag %s', (email) => {
    expect(names(`write to ${email}`)).toEqual([]);
  });
});
