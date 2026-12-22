export type Campaign = { name: string; spend: number; conversions: number };

export type WeekMetrics = {
  spend: number;
  budget: number;
  revenue: number;
  newCustomers: number;
  brandedSpend: number;
  cpm: number;
  campaigns: Campaign[];
};

export type Store = { id: string; name: string; category?: string; weeks: WeekMetrics[] };

export type Flag = { ruleId: string; severity: 'high' | 'medium'; finding: string; action: string };
export type Pass = { ruleId: string; why: string };

export type Rule = { id: string; label: string; check(store: Store): Flag | Pass };

export type ScanResult = {
  stages: ['pulled', 'rules applied', 'flags raised'];
  flags: Flag[];
  notFlagged: Pass[];
};
