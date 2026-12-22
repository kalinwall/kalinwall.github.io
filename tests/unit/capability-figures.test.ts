import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../../src/data/numbers';

const dir = 'src/content/capabilities';
const all = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
const found = (re: RegExp) => [...all.matchAll(re)].map((m) => m[1]);

describe('build figures in case studies match numbers.ts', () => {
  it.each([
    ['commits', /(~?\d[\d,]*|three|four|seven|twelve) commits/g, build.commits],
    ['test files', /(~?\d[\d,]*|three|four|seven|twelve) test files/g, String(build.testFiles)],
    ['role plugins', /(~?\d[\d,]*|three|four|seven|twelve) role plugins/gi, String(build.rolePlugins)],
    ['servers', /(~?\d[\d,]*|three|four|seven|twelve) (?:MCP )?servers (?:built|written)/gi, String(build.mcpServers)],
    ['workflows', /(~?\d[\d,]*|three|four|seven|twelve) (?:custom )?workflows/g, build.workflows],
    ['rule files', /(~?\d[\d,]*|three|four|seven|twelve) (?:written )?decision-rule files/gi, String(build.ruleFiles)],
    ['specialist agents', /(~?\d[\d,]*|three|four|seven|twelve) specialist agents/gi, String(build.subagents)],
    ['tracking agents', /(~?\d[\d,]*|three|four|seven|twelve) tracking agents/gi, String(build.trackingAgents)],
  ] as const)('%s', (_name, re, expected) => {
    const words: Record<string, string> = { three: '3', seven: '7', twelve: '12', four: '4' };
    const values = found(re).map((v) => words[v.toLowerCase()] ?? v);
    expect(values.length).toBeGreaterThan(0);
    for (const v of values) expect(v).toBe(expected);
  });
});
