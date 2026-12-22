import { rules as defaultRules } from './rules';
import type { Flag, Pass, Rule, ScanResult, Store } from './types';

const isFlag = (r: Flag | Pass): r is Flag => 'severity' in r;

export function scan(store: Store, rules: Rule[] = defaultRules): ScanResult {
  const results = rules.map((rule) => rule.check(store));
  return {
    stages: ['pulled', 'rules applied', 'flags raised'],
    flags: results.filter(isFlag),
    notFlagged: results.filter((r): r is Pass => !isFlag(r)),
  };
}
