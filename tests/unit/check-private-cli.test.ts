import { describe, it, expect, beforeAll } from 'vitest';
import { execSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve('scripts/check-private.ts');
const tsx = resolve('node_modules/.bin/tsx');

function repo(setup: (dir: string, git: (cmd: string) => void) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'guard-'));
  const git = (cmd: string) => execSync(`git ${cmd}`, { cwd: dir, stdio: 'ignore' });
  git('init -q');
  git('config user.name Test');
  git('config user.email test@users.noreply.github.com');
  const termsFile = join(mkdtempSync(join(tmpdir(), 'terms-')), 'terms.txt');
  writeFileSync(termsFile, 'acme widgets\n');
  setup(dir, git);
  return spawnSync(tsx, [cli], { cwd: dir, env: { ...process.env, PRIVATE_TERMS_FILE: termsFile }, encoding: 'utf8' });
}

describe('check-private CLI', () => {
  beforeAll(() => { /* tsx is a dev dependency */ });

  it('passes a clean repo', () => {
    const r = repo((dir, git) => { writeFileSync(join(dir, 'a.md'), 'hello'); git('add a.md'); git('commit -q -m init'); });
    expect(r.status).toBe(0);
  });

  it('fails on a private term in a commit message', () => {
    const r = repo((dir, git) => { writeFileSync(join(dir, 'a.md'), 'hello'); git('add a.md'); git('commit -q -m "fix for Acme Widgets"'); });
    expect(r.status).toBe(1);
  });

  it('fails on a non-noreply committer email', () => {
    const r = repo((dir, git) => {
      writeFileSync(join(dir, 'a.md'), 'hello'); git('add a.md');
      execSync('git commit -q -m init', { cwd: dir, stdio: 'ignore', env: { ...process.env, GIT_COMMITTER_EMAIL: 'me@my-laptop.local' } });
    });
    expect(r.status).toBe(1);
  });

  it('still applies private terms inside the guard\'s own test file', () => {
    const r = repo((dir, git) => {
      mkdirSync(join(dir, 'tests/unit'), { recursive: true });
      writeFileSync(join(dir, 'tests/unit/check-private.test.ts'), "const fixture = 'Acme Widgets';");
      git('add -A'); git('commit -q -m init');
    });
    expect(r.status).toBe(1);
  });

  it('skips binary files such as images', () => {
    const r = repo((dir, git) => {
      writeFileSync(join(dir, 'shot.png'), Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01]), Buffer.from(' Acme Widgets ')]));
      git('add -A'); git('commit -q -m init');
    });
    expect(r.status).toBe(0);
  });
});
