// Single source for every figure on the site. Before-times are Kalin's estimates;
// "now" is ~5 minutes per run (1–2 min review + 1–2 min run, rounded up).
// Monthly volume is one strategist's 30-day usage, so totals are "for one strategist".

export type Workflow = {
  name: string;
  beforeMin?: number;
  nowMin: number;
  runsPerMonth: number;
  beforeMonthlyMin?: number;
};

export const workflows: Workflow[] = [
  { name: 'Weekly client update', beforeMin: 30, nowMin: 5, runsPerMonth: 25 },
  { name: 'Meeting → tasks → recap email', beforeMin: 20, nowMin: 5, runsPerMonth: 20 },
  // ~4 hours a week by hand, averaged to a month.
  { name: 'Creative approval queue', nowMin: 5, runsPerMonth: 19, beforeMonthlyMin: (240 * 52) / 12 },
  { name: 'Pacing sheet update', beforeMin: 20, nowMin: 5, runsPerMonth: 11 },
  { name: 'Branded search audit', beforeMin: 40, nowMin: 5, runsPerMonth: 9 },
  { name: 'Red-flag portfolio scan', beforeMin: 60, nowMin: 5, runsPerMonth: 4 },
];

export const monthlyBeforeMin = (w: Workflow) => w.beforeMonthlyMin ?? (w.beforeMin ?? 0) * w.runsPerMonth;
export const monthlyNowMin = (w: Workflow) => w.nowMin * w.runsPerMonth;

export function totals() {
  const beforeMin = workflows.reduce((s, w) => s + monthlyBeforeMin(w), 0);
  const nowMin = workflows.reduce((s, w) => s + monthlyNowMin(w), 0);
  const savedMin = beforeMin - nowMin;
  return {
    beforeMin,
    nowMin,
    savedMin,
    pctSaved: (savedMin / beforeMin) * 100,
    savedHoursPerYear: (savedMin / 60) * 12,
  };
}

const t = totals();
const hours = (min: number) => Math.round(min / 60);

export const display = {
  monthlyBefore: `~${hours(t.beforeMin)}`,
  monthlyNow: `~${hours(t.nowMin)}`,
  monthlySaved: `~${hours(t.savedMin)}`,
  pct: `~${Math.round(t.pctSaved)}%`,
  // Rounded down to the nearest 50 so the headline never overstates.
  yearly: `~${Math.floor(t.savedHoursPerYear / 50) * 50}`,
};

export const build = {
  hours: '400+',
  mcpServers: 3,
  workflows: '~60',
  subagents: 4,
  trackingAgents: 3,
  ruleFiles: 12,
  commits: '1,420',
  testFiles: 747,
  rolePlugins: 7,
};
