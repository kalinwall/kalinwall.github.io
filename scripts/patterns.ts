// Non-sensitive patterns that are always checked. Private names live outside the repo.
export const patterns: { name: string; regex: RegExp }[] = [
  { name: 'gcp-project-id', regex: /\b[a-z]+-[a-z]+-\d{6}-[a-z]\d\b/g },
  { name: 'github-token', regex: /\bgh[opsu]_[A-Za-z0-9]{20,}/g },
  { name: 'google-oauth-token', regex: /\bya29\.[\w-]+/g },
  { name: 'api-key', regex: /\bsk-[A-Za-z0-9-]{20,}/g },
  { name: 'email', regex: /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g },
  { name: 'pay-status', regex: /\b(?:pro bono|unpaid)\b/gi },
];
