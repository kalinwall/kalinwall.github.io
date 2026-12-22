import type { Recap } from './types';

export type GateState = 'draft' | 'approved' | 'sent';

export function createGate(_recap: Recap) {
  let current: GateState = 'draft';
  return {
    state: () => current,
    approve() {
      if (current === 'draft') current = 'approved';
    },
    send() {
      if (current !== 'approved') throw new Error('approval required');
      current = 'sent';
    },
  };
}
