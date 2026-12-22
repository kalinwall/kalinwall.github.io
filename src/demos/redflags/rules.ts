import type { Flag, Pass, Rule, Store, WeekMetrics } from './types';

// The latest week is compared with the four weeks before it.
const latest = (s: Store) => s.weeks[s.weeks.length - 1];
const prior = (s: Store) => s.weeks.slice(-5, -1);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const roas = (w: WeekMetrics) => (w.spend ? w.revenue / w.spend : 0);
const pct = (x: number) => `${Math.round(Math.abs(x) * 100)}%`;
const usd = (x: number) => `$${Math.round(x).toLocaleString('en-US')}`;

const flag = (ruleId: string, severity: Flag['severity'], finding: string, action: string): Flag => ({ ruleId, severity, finding, action });
const pass = (ruleId: string, why: string): Pass => ({ ruleId, why });

export const rules: Rule[] = [
  {
    id: 'roas-drop',
    label: 'Return on ad spend dropped',
    check(s) {
      const now = roas(latest(s));
      const base = avg(prior(s).map(roas));
      const change = base ? now / base - 1 : 0;
      if (now < 0.75 * base) {
        return flag(this.id, 'high', `ROAS fell to ${now.toFixed(2)} from a 4-week average of ${base.toFixed(2)} (down ${pct(change)}).`,
          'Check new-customer economics and conversion tracking before touching budgets; a tracking break looks the same as a demand drop.');
      }
      return pass(this.id, change < 0
        ? `ROAS is down ${pct(change)} against its 4-week average, inside normal variance (the flag fires past 25%).`
        : 'ROAS is at or above its 4-week average.');
    },
  },
  {
    id: 'pacing',
    label: 'Spend is over budget',
    check(s) {
      const w = latest(s);
      if (w.spend > 1.1 * w.budget) {
        return flag(this.id, 'medium', `Spent ${usd(w.spend)} against a ${usd(w.budget)} weekly budget (${pct(w.spend / w.budget - 1)} over).`,
          'Find the campaign driving the overspend and confirm the extra spend is earning new customers before the month closes.');
      }
      return pass(this.id, `Spend is ${pct(w.spend / w.budget)} of budget, inside the 110% limit.`);
    },
  },
  {
    id: 'branded-share',
    label: 'Branded search is taking too much spend',
    check(s) {
      const w = latest(s);
      const share = w.spend ? w.brandedSpend / w.spend : 0;
      if (share > 0.4) {
        return flag(this.id, 'medium', `Branded search took ${pct(share)} of spend this week.`,
          'Branded search mostly harvests demand that already exists. Judge it separately and move budget toward demand creation.');
      }
      return pass(this.id, `Branded search is ${pct(share)} of spend, under the 40% limit.`);
    },
  },
  {
    id: 'new-customer-cpa',
    label: 'New customers got more expensive',
    check(s) {
      const w = latest(s);
      const base = avg(prior(s).filter((p) => p.newCustomers > 0).map((p) => p.spend / p.newCustomers));
      if (w.newCustomers === 0) {
        return flag(this.id, 'high', `No new customers this week on ${usd(w.spend)} of spend.`,
          'Confirm conversion tracking first, then check whether spend shifted to returning-customer campaigns.');
      }
      const cpa = w.spend / w.newCustomers;
      if (cpa > 1.3 * base) {
        return flag(this.id, 'high', `Cost per new customer rose to ${usd(cpa)} from a 4-week average of ${usd(base)} (up ${pct(cpa / base - 1)}).`,
          'Look at prospecting creative and audiences first; acquisition is judged on new-customer economics, not blended ROAS.');
      }
      return pass(this.id, `Cost per new customer is ${usd(cpa)}, within 30% of its 4-week average.`);
    },
  },
  {
    id: 'zero-conversion',
    label: 'A campaign spent with no conversions',
    check(s) {
      const dead = latest(s).campaigns.filter((c) => c.spend >= 500 && c.conversions === 0);
      if (dead.length) {
        return flag(this.id, 'medium', `${dead.map((c) => `${c.name} (${usd(c.spend)})`).join(', ')} spent with no conversions.`,
          'Pause or cap it, or confirm it has a different job (such as video reach) that is measured elsewhere.');
      }
      return pass(this.id, 'Every campaign spending $500 or more converted this week.');
    },
  },
  {
    id: 'cpm-spike',
    label: 'Cost per thousand impressions spiked',
    check(s) {
      const now = latest(s).cpm;
      const base = avg(prior(s).map((w) => w.cpm));
      if (now > 1.5 * base) {
        return flag(this.id, 'medium', `CPM rose to ${usd(now)} from a 4-week average of ${usd(base)}.`,
          'Check for audience overlap and creative fatigue; seasonal auctions also raise CPMs.');
      }
      return pass(this.id, `CPM is ${usd(now)}, within 50% of its 4-week average.`);
    },
  },
];
