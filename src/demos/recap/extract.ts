import type { Empty, Recap, Task } from './types';

export const MAX_CHARS = 20_000;
export const MAX_TASKS = 25;

const SPEAKER = /^\s*([A-Z][\w.'-]*(?: [A-Z][\w.'-]*){0,2}):\s*(.*)$/;
const ACTION = /\b(?:I'll|I will|I can|can you|could you|let's|let us|we'll|we will)\b/i;
const LEAD = /^\s*(?:I'll|I will|I can|can you|could you|let's|let us|we'll|we will)\s+/i;
const DUE = /\bby (Monday|Tuesday|Wednesday|Thursday|Friday|tomorrow|EOD|end of day|next week)\b/i;

const tidy = (s: string) => {
  const t = s.replace(LEAD, '').replace(/[.?!\s]+$/, '').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function buildEmail(tasks: Task[]): Recap['email'] {
  const lines = tasks.map((t) => `- ${t.owner}: ${t.title}${t.due ? ` (due ${t.due})` : ''}`);
  return {
    subject: 'Recap and next steps',
    body: ['Hi all,', '', 'Thanks for the time today. Here is what we agreed and who owns each piece:', '', ...lines, '', 'Reply here if anything is missing or wrong.'].join('\n'),
  };
}

export function extract(transcript: string): Recap | Empty {
  const truncated = transcript.length > MAX_CHARS;
  const text = (truncated ? transcript.slice(0, MAX_CHARS) : transcript).replace(/[\u2018\u2019]/g, "'");
  const tasks: Task[] = [];

  for (const raw of text.split(/\r?\n/)) {
    if (tasks.length >= MAX_TASKS) break;
    const line = raw.slice(0, 1000);
    const m = line.match(SPEAKER);
    const owner = m ? m[1] : 'Unassigned';
    const said = m ? m[2] : line;
    if (!ACTION.test(said)) continue;
    const title = tidy(said);
    if (!title) continue;
    const due = said.match(DUE)?.[1] ?? null;
    tasks.push({ title, owner, due });
  }

  if (!tasks.length) {
    return { empty: true, reason: "No action items found. Try lines like \"Maya: I'll send the budget by Friday\"." };
  }
  return { tasks, email: buildEmail(tasks), ...(truncated ? { truncated: true } : {}) };
}
