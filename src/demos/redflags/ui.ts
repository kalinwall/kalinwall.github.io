import { scan } from './engine';
import { rules } from './rules';
import { stores } from './stores';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = (ms: number) => new Promise((r) => setTimeout(r, reduceMotion() ? 0 : ms));
const label = (ruleId: string) => rules.find((r) => r.id === ruleId)?.label ?? ruleId;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const stageText: Record<string, string> = {
  pulled: 'Data pulled: six weeks of spend, revenue, customers and campaigns.',
  'rules applied': `Rules applied: ${rules.length} decision rules checked.`,
  'flags raised': 'Flags raised.',
};

export function mountRedFlags(root: HTMLElement) {
  const form = root.querySelector('form')!;
  const log = root.querySelector<HTMLElement>('[role="status"] ol')!;
  const results = root.querySelector<HTMLElement>('.results')!;
  const button = form.querySelector('button')!;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = new FormData(form).get('store');
    const store = stores.find((s) => s.id === id);
    if (!store) return;

    button.disabled = true;
    log.replaceChildren();
    results.replaceChildren();
    const result = scan(store);

    for (const stage of result.stages) {
      await pause(400);
      const text = stage === 'flags raised' ? `Flags raised: ${result.flags.length}.` : stageText[stage];
      log.append(el('li', '', `${stage}: ${text.replace(/^[^:]+: /, '')}`));
    }

    const flagList = el('div', 'flags');
    flagList.append(el('h2', '', result.flags.length ? `${result.flags.length} flagged` : 'Nothing flagged'));
    for (const f of result.flags) {
      const card = el('article', `flag flag-${f.severity}`);
      card.append(el('p', 'priority', f.severity === 'high' ? 'High priority' : 'Medium priority'), el('h3', '', label(f.ruleId)), el('p', 'finding', f.finding), el('p', 'action', `Do next: ${f.action}`));
      flagList.append(card);
    }

    const passList = el('div', 'passes');
    passList.append(el('h2', '', 'Checked and not flagged, and why'));
    const ul = el('ul', '');
    for (const p of result.notFlagged) {
      const li = el('li', 'pass');
      li.append(el('strong', '', `${label(p.ruleId)}: `), document.createTextNode(p.why));
      ul.append(li);
    }
    passList.append(ul);

    results.append(flagList, passList);
    button.disabled = false;
  });
}
