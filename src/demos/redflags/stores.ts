import type { Store, WeekMetrics } from './types';

// Fictional stores. Weeks run oldest to newest; the last week is the one scanned.
const week = (w: Omit<WeekMetrics, 'campaigns'>, campaigns: WeekMetrics['campaigns']): WeekMetrics => ({ ...w, campaigns });

const northpeakCampaigns = [
  { name: 'Prospecting', spend: 6000, conversions: 50 },
  { name: 'Retargeting', spend: 2500, conversions: 40 },
  { name: 'Branded search', spend: 1500, conversions: 30 },
];
const northpeakSteady = week({ spend: 10000, budget: 10000, revenue: 40000, newCustomers: 100, brandedSpend: 1500, cpm: 12 }, northpeakCampaigns);

const lumenCampaigns = [
  { name: 'Prospecting', spend: 4000, conversions: 45 },
  { name: 'Retargeting', spend: 1600, conversions: 30 },
  { name: 'Branded search', spend: 2400, conversions: 35 },
];
const lumenSteady = week({ spend: 8000, budget: 8000, revenue: 28000, newCustomers: 80, brandedSpend: 2400, cpm: 10 }, lumenCampaigns);

const harborCampaigns = [
  { name: 'Prospecting', spend: 3200, conversions: 40 },
  { name: 'Subscriptions', spend: 1000, conversions: 25 },
  { name: 'Branded search', spend: 800, conversions: 20 },
];
const harborSteady = week({ spend: 5000, budget: 5000, revenue: 20000, newCustomers: 60, brandedSpend: 800, cpm: 9 }, harborCampaigns);

export const stores: Store[] = [
  {
    id: 'northpeak-outdoor',
    name: 'Northpeak Outdoor',
    category: 'Outdoor gear',
    weeks: [northpeakSteady, northpeakSteady, northpeakSteady, northpeakSteady, northpeakSteady,
      week({ spend: 10200, budget: 10000, revenue: 26000, newCustomers: 65, brandedSpend: 1500, cpm: 13 }, [
        { name: 'Prospecting', spend: 6200, conversions: 28 },
        { name: 'Retargeting', spend: 2500, conversions: 35 },
        { name: 'Branded search', spend: 1500, conversions: 29 },
      ])],
  },
  {
    id: 'lumen-skincare',
    name: 'Lumen Skincare',
    category: 'Beauty',
    weeks: [lumenSteady, lumenSteady, lumenSteady, lumenSteady, lumenSteady,
      week({ spend: 9200, budget: 8000, revenue: 32200, newCustomers: 90, brandedSpend: 4000, cpm: 11 }, [
        { name: 'Prospecting', spend: 3600, conversions: 44 },
        { name: 'Retargeting', spend: 1600, conversions: 31 },
        { name: 'Branded search', spend: 4000, conversions: 52 },
      ])],
  },
  {
    id: 'harbor-coffee',
    name: 'Harbor Coffee Co.',
    category: 'Coffee subscriptions',
    weeks: [harborSteady, harborSteady, harborSteady, harborSteady, harborSteady,
      week({ spend: 5000, budget: 5000, revenue: 17600, newCustomers: 58, brandedSpend: 800, cpm: 9.5 }, harborCampaigns)],
  },
];
