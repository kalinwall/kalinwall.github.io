import type { Recap } from './types';
import { buildEmail } from './extract';

export type Sample = { id: string; title: string; transcript: string; recap: Recap };

const agencyTasks = [
  { title: 'Move 15% of prospecting budget into the two winning ad sets', owner: 'Priya', due: 'Wednesday' },
  { title: 'Send three new hooks for the spring bundle', owner: 'Marcus', due: 'Friday' },
  { title: 'Confirm the returns policy change goes live before the sale', owner: 'Dana (client)', due: 'Thursday' },
  { title: 'Rebuild the weekly report around new-customer cost', owner: 'Priya', due: 'next week' },
];

const inHouseTasks = [
  { title: 'Fix the purchase event that double-fires on the thank-you page', owner: 'Leo', due: 'Tuesday' },
  { title: 'Hold launch emails until tracking is confirmed', owner: 'Aisha', due: null },
  { title: 'Draft the launch-day recap for the leadership channel', owner: 'Aisha', due: 'Friday' },
  { title: 'Pull a baseline of last launch for comparison', owner: 'Sam', due: 'Monday' },
];

export const samples: Sample[] = [
  {
    id: 'agency-weekly',
    title: 'Agency weekly sync with a fictional apparel brand',
    transcript: [
      'Priya: Quick one today. Prospecting is soft but two ad sets are carrying the account.',
      "Dana: Our team noticed sales dipped midweek. Is that the ads or the site?",
      "Priya: Mostly the site. Checkout errors spiked Tuesday. Ads held steady once you adjust for that.",
      "Marcus: Creative is tired on the spring bundle. Frequency is above four.",
      "Priya: I'll move 15% of prospecting into the two winners by Wednesday.",
      "Marcus: I'll send three new hooks for the bundle by Friday.",
      "Dana: Good. We're also changing the returns policy before the sale.",
      "Priya: Can you confirm it's live by Thursday? It changes the ad copy.",
      "Dana: Yes, I'll confirm by Thursday.",
      "Priya: Last thing, I'd like the weekly report to lead with new-customer cost, not blended ROAS. I'll rebuild it by next week.",
    ].join('\n'),
    recap: { tasks: agencyTasks, email: buildEmail(agencyTasks) },
  },
  {
    id: 'inhouse-launch',
    title: 'In-house launch check-in for a fictional kitchenware brand',
    transcript: [
      'Aisha: Launch is Thursday. Where are we on tracking?',
      "Leo: The purchase event fires twice on the thank-you page. Revenue in analytics is inflated.",
      "Aisha: That has to be fixed before launch or every number will be wrong.",
      "Leo: I'll fix the double-fire by Tuesday and send a test order screenshot.",
      "Aisha: Then I'll hold launch emails until you confirm tracking.",
      "Sam: Do we have a baseline from the last launch?",
      "Aisha: Not a clean one. Can you pull it by Monday?",
      "Sam: Yes, I'll pull it by Monday.",
      "Aisha: And I'll draft the launch-day recap for leadership by Friday.",
    ].join('\n'),
    recap: { tasks: inHouseTasks, email: buildEmail(inHouseTasks) },
  },
];

export const recapForSample = (id: string): Recap | undefined => samples.find((s) => s.id === id)?.recap;
