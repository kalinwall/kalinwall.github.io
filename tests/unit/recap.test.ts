import { describe, it, expect } from 'vitest';
import { samples, recapForSample } from '../../src/demos/recap/samples';
import { extract, MAX_CHARS, MAX_TASKS } from '../../src/demos/recap/extract';
import { createGate } from '../../src/demos/recap/gate';
import type { Recap } from '../../src/demos/recap/types';

const isRecap = (r: ReturnType<typeof extract>): r is Recap & { truncated?: boolean } => !('empty' in r);

describe('meeting recap', () => {
  it('ships two fictional sample calls with written recaps', () => {
    expect(samples).toHaveLength(2);
    for (const s of samples) {
      expect(s.transcript.length).toBeGreaterThan(200);
      expect(s.recap.tasks.length).toBeGreaterThan(2);
      expect(recapForSample(s.id)).toBe(s.recap);
    }
  });

  it('pulls tasks, owners and due days from pasted lines', () => {
    const r = extract('Maya: I\'ll send the budget by Friday\nJon: can you update the deck');
    expect(isRecap(r)).toBe(true);
    if (!isRecap(r)) return;
    expect(r.tasks.map((t) => [t.owner, t.due])).toEqual([['Maya', 'Friday'], ['Jon', null]]);
    expect(r.tasks[0].title).toBe('Send the budget by Friday');
    expect(r.email.body).toContain('Send the budget by Friday');
  });

  it('assigns unlabeled lines to Unassigned', () => {
    const r = extract("I'll draft the brief by Monday");
    expect(isRecap(r) && r.tasks[0].owner).toBe('Unassigned');
  });

  it.each(['', '   ', 'hello 👋', 'Maya: thanks everyone, great call'])('returns an empty state for %j', (input) => {
    const r = extract(input);
    expect('empty' in r && r.empty).toBe(true);
    expect('reason' in r && r.reason.length).toBeGreaterThan(0);
  });

  it('truncates very long input instead of hanging', () => {
    const huge = "Maya: I'll send the budget by Friday " + 'x'.repeat(50_000);
    const started = performance.now();
    const r = extract(huge);
    expect(performance.now() - started).toBeLessThan(500);
    expect(isRecap(r) && r.truncated).toBe(true);
    expect(MAX_CHARS).toBe(20_000);
  });

  it('caps the number of tasks', () => {
    const many = Array.from({ length: 60 }, (_, i) => `Sam: I'll fix item ${i}`).join('\n');
    const r = extract(many);
    expect(isRecap(r) && r.tasks.length).toBe(MAX_TASKS);
  });

  it('will not send before approval', () => {
    const gate = createGate(samples[0].recap);
    expect(gate.state()).toBe('draft');
    expect(() => gate.send()).toThrow('approval required');
    gate.approve();
    expect(gate.state()).toBe('approved');
    gate.send();
    expect(gate.state()).toBe('sent');
  });
});

describe('pasted notes with typographic apostrophes', () => {
  it('reads curly apostrophes like straight ones', () => {
    const r = extract('Maya: I\u2019ll send the budget by Friday\nJon: Let\u2019s move the call\nSam: We\u2019ll ship it');
    expect(isRecap(r) && r.tasks.map((t) => t.owner)).toEqual(['Maya', 'Jon', 'Sam']);
  });
});
