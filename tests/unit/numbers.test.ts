import { describe, it, expect } from 'vitest';
import { workflows, totals, display, build } from '../../src/data/numbers';

describe('numbers', () => {
  it('holds the six approved workflows', () => {
    expect(workflows.map((w) => [w.beforeMin, w.nowMin, w.runsPerMonth, w.beforeMonthlyMin])).toEqual([
      [30, 5, 25, undefined],
      [20, 5, 20, undefined],
      [undefined, 5, 19, 1040],
      [20, 5, 11, undefined],
      [40, 5, 9, undefined],
      [60, 5, 4, undefined],
    ]);
  });

  it('computes monthly totals in minutes', () => {
    const t = totals();
    expect(t.beforeMin).toBe(3010);
    expect(t.nowMin).toBe(440);
    expect(t.savedMin).toBe(2570);
    expect(Math.round(t.pctSaved)).toBe(85);
    expect(Math.round(t.savedHoursPerYear)).toBe(514);
  });

  it('derives the display strings', () => {
    expect(display).toEqual({
      monthlyBefore: '~50',
      monthlyNow: '~7',
      monthlySaved: '~43',
      pct: '~85%',
      yearly: '~500',
    });
  });

  it('holds the build-scale facts', () => {
    expect(build).toEqual({
      hours: '400+',
      mcpServers: 3,
      workflows: '~60',
      subagents: 4,
      trackingAgents: 3,
      ruleFiles: 12,
      commits: '1,420',
      testFiles: 747,
      rolePlugins: 7,
    });
  });
});
