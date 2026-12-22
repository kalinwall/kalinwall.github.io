import { describe, it, expect } from 'vitest';
import { scan } from '../../src/demos/redflags/engine';
import { stores } from '../../src/demos/redflags/stores';
import type { Store, WeekMetrics } from '../../src/demos/redflags/types';

const byId = (id: string) => {
  const s = stores.find((x) => x.id === id);
  if (!s) throw new Error(`missing store ${id}`);
  return s;
};
const flagIds = (store: Store) => scan(store).flags.map((f) => f.ruleId).sort();

const steady: WeekMetrics = {
  spend: 1000, budget: 1000, revenue: 4000, newCustomers: 10, brandedSpend: 100, cpm: 10,
  campaigns: [{ name: 'Prospecting', spend: 1000, conversions: 10 }],
};
const storeWith = (last: Partial<WeekMetrics>): Store => ({
  id: 'test', name: 'Test', weeks: [steady, steady, steady, steady, steady, { ...steady, ...last }],
});

describe('red-flag scanner', () => {
  it('offers three fictional stores', () => {
    expect(stores.map((s) => s.id)).toEqual(['northpeak-outdoor', 'lumen-skincare', 'harbor-coffee']);
    for (const s of stores) expect(s.weeks).toHaveLength(6);
  });

  it('runs its stages in a fixed order', () => {
    expect(scan(byId('harbor-coffee')).stages).toEqual(['pulled', 'rules applied', 'flags raised']);
  });

  it('flags the ROAS drop and new-customer CPA at Northpeak Outdoor', () => {
    expect(flagIds(byId('northpeak-outdoor'))).toEqual(['new-customer-cpa', 'roas-drop']);
  });

  it('flags pacing and branded share at Lumen Skincare', () => {
    expect(flagIds(byId('lumen-skincare'))).toEqual(['branded-share', 'pacing']);
  });

  it('raises nothing at Harbor Coffee and explains the ROAS dip as normal variance', () => {
    const result = scan(byId('harbor-coffee'));
    expect(result.flags).toEqual([]);
    const roas = result.notFlagged.find((p) => p.ruleId === 'roas-drop');
    expect(roas?.why).toMatch(/normal variance/i);
  });

  it('marks ROAS drops and CPA jumps high, the rest medium', () => {
    const sev = Object.fromEntries(scan(byId('northpeak-outdoor')).flags.map((f) => [f.ruleId, f.severity]));
    expect(sev).toEqual({ 'roas-drop': 'high', 'new-customer-cpa': 'high' });
    expect(scan(byId('lumen-skincare')).flags.every((f) => f.severity === 'medium')).toBe(true);
  });

  it('flags a week with zero new customers without dividing by zero', () => {
    const flag = scan(storeWith({ newCustomers: 0 })).flags.find((f) => f.ruleId === 'new-customer-cpa');
    expect(flag).toBeDefined();
    expect(flag?.finding).not.toMatch(/Infinity|NaN/);
  });

  it('flags a campaign spending $500+ with no conversions', () => {
    const ids = scan(storeWith({ campaigns: [{ name: 'Video test', spend: 500, conversions: 0 }, { name: 'Prospecting', spend: 500, conversions: 10 }] })).flags.map((f) => f.ruleId);
    expect(ids).toContain('zero-conversion');
  });

  it('does not flag a $499 campaign with no conversions', () => {
    const ids = scan(storeWith({ campaigns: [{ name: 'Video test', spend: 499, conversions: 0 }, { name: 'Prospecting', spend: 501, conversions: 10 }] })).flags.map((f) => f.ruleId);
    expect(ids).not.toContain('zero-conversion');
  });

  it('flags a CPM above 1.5x its four-week average', () => {
    expect(scan(storeWith({ cpm: 15.1 })).flags.map((f) => f.ruleId)).toContain('cpm-spike');
    expect(scan(storeWith({ cpm: 15 })).flags.map((f) => f.ruleId)).not.toContain('cpm-spike');
  });

  it('gives every flag a finding and an action, and every pass a reason', () => {
    for (const s of stores) {
      const r = scan(s);
      expect(r.flags.length + r.notFlagged.length).toBe(6);
      for (const f of r.flags) expect(f.finding && f.action).toBeTruthy();
      for (const p of r.notFlagged) expect(p.why).toBeTruthy();
    }
  });
});
