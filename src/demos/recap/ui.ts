import { extract } from './extract';
import { createGate } from './gate';
import { recapForSample, samples } from './samples';
import type { Recap } from './types';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const gateText = { draft: 'Draft. Needs approval before it can send.', approved: 'Approved. Ready to send.', sent: 'Sent (simulated). Nothing left your browser.' };

function renderRecap(results: HTMLElement, recap: Recap) {
  const table = el('table', 'tasks-table');
  table.append(el('caption', '', 'Proposed tasks'));
  const head = el('thead');
  const hr = el('tr');
  for (const h of ['Task', 'Owner', 'Due']) {
    const th = el('th', '', h);
    th.scope = 'col';
    hr.append(th);
  }
  head.append(hr);
  const body = el('tbody');
  for (const t of recap.tasks) {
    const tr = el('tr');
    tr.append(el('td', '', t.title), el('td', '', t.owner), el('td', '', t.due ?? '—'));
    body.append(tr);
  }
  table.append(head, body);
  const wrap = el('div', 'table-wrap');
  wrap.append(table);

  const email = el('section', 'email-draft');
  email.setAttribute('aria-label', 'Drafted recap email');
  email.append(el('p', 'email-title', 'Drafted email'), el('p', 'subject', `Subject: ${recap.email.subject}`), el('pre', 'body', recap.email.body));

  const gate = createGate(recap);
  const status = el('p', 'gate-status', gateText.draft);
  status.setAttribute('role', 'status');
  const approve = el('button', 'button secondary', 'Approve');
  const send = el('button', 'button', 'Send');
  approve.type = send.type = 'button';
  send.disabled = true;
  approve.addEventListener('click', () => {
    gate.approve();
    status.textContent = gateText[gate.state()];
    approve.disabled = true;
    send.disabled = false;
    send.focus();
  });
  send.addEventListener('click', () => {
    gate.send();
    status.textContent = gateText[gate.state()];
    send.disabled = true;
  });
  const controls = el('div', 'gate');
  controls.append(approve, send, status);

  results.replaceChildren(wrap, email, controls);
}

export function mountRecap(root: HTMLElement) {
  const form = root.querySelector('form')!;
  const textarea = form.querySelector('textarea')!;
  const message = root.querySelector<HTMLElement>('[role="status"]')!;
  const results = root.querySelector<HTMLElement>('.results')!;

  const sync = () => {
    const choice = new FormData(form).get('source');
    const sample = samples.find((s) => s.id === choice);
    textarea.readOnly = !!sample;
    textarea.value = sample ? sample.transcript : '';
    if (!sample) textarea.focus();
  };
  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'source') sync();
  });
  sync();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const choice = String(new FormData(form).get('source'));
    const recap = recapForSample(choice) ?? extract(textarea.value);
    if ('empty' in recap) {
      results.replaceChildren();
      message.textContent = recap.reason;
      return;
    }
    message.textContent = `Found ${recap.tasks.length} action item${recap.tasks.length === 1 ? '' : 's'}.${recap.truncated ? ' The transcript was long, so only the first 20,000 characters were read.' : ''}`;
    renderRecap(results, recap);
  });
}
