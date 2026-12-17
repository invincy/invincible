import { post, checkCash, reconcileDrawer } from './model.mjs?v=tally15';

const prefix = 'invincible.cashier.local.v1.';
const read = (id) => JSON.parse(localStorage.getItem(prefix + id));
let notifyList, notifyActive, log;
function list() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .map((k) => read(k.slice(prefix.length)).counter)
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
}
export function archives() {
  return list()
    .filter((c) => c.status === 'closed')
    .map((c) => read(c.id));
}
const active = (items) => items.find((c) => c.status === 'open') || items[0] || null;
function publish(record) {
  const { counter, rows } = record;
  localStorage.setItem(prefix + counter.id, JSON.stringify(record));
  if (log?.id === counter.id) log.next(rows.slice());
  notifyActive?.(counter);
  if (counter.transactionCount === 0 || counter.status === 'closed') notifyList?.(list());
}
export async function observeAuth(next) {
  next({ uid: 'local-guest-v1' });
}
export const storageError = (e) => e.message || 'Check available device storage.';
export function watchCounters(uid, next) {
  notifyList = next;
  next(list());
  return () => {
    notifyList = null;
  };
}
export function watchActive(uid, next) {
  notifyActive = next;
  next(active(list()));
  return () => {
    notifyActive = null;
  };
}
export function watchTransactions(uid, id, next) {
  log = { id, next };
  next(read(id).rows);
  return () => {
    log = null;
  };
}
export async function startCounter(uid, id, opening, current) {
  if (!current()) throw Error('Counter changed.');
  const existing = active(list());
  if (existing?.status === 'open') return existing.id;
  publish({
    counter: {
      id,
      opening,
      balance: opening,
      createdAtMs: Date.now(),
      status: 'open',
      collected: 0,
      cashIn: 0,
      cashOut: 0,
      transactionCount: 0,
    },
    rows: [],
    applied: {},
  });
  return id;
}
export async function saveEntry(uid, id, draft, current) {
  const record = read(id);
  if (!current() || !record) throw Error('Counter changed.');
  if (record.applied[draft.id]) return;
  const index = draft.target ? record.rows.findIndex((r) => r.id === draft.target) : -1;
  const prior = record.rows[index];
  const { counter, row } = post(record.counter, draft, prior);
  row.version = (prior?.version || 0) + 1;
  row.id = draft.target || draft.id;
  if (prior) {
    row.history = [
      ...(prior.history || []),
      {
        atMs: draft.atMs,
        reason: draft.reason || 'Edited',
        amounts: prior.amounts,
        receivedCash: prior.receivedCash,
        returnedCash: prior.returnedCash,
      },
    ];
    record.rows[index] = row;
  } else record.rows.push(row);
  record.counter = counter;
  record.applied[draft.id] = true;
  publish(record);
}
export async function closeCounter(uid, id, expected, actual, current) {
  checkCash(actual);
  const record = read(id);
  if (!current() || record.counter.status !== 'open' || record.counter.revision !== expected.revision)
    throw Error('Drawer changed. Check the tally again.');
  record.counter = { ...record.counter, actual, status: 'closed', closedAtMs: Date.now() };
  publish(record);
}
window.addEventListener('storage', (event) => {
  if (event.key?.startsWith(prefix)) {
    const items = list();
    notifyList?.(items);
    const c = active(items);
    if (log && read(log.id)) log.next(read(log.id).rows);
    notifyActive?.(c);
  }
});

export async function tallyDrawer(uid, id, expectedRevision, tally, current) {
  const record = read(id);
  if (!current() || !record) throw Error('Counter changed.');
  record.counter = reconcileDrawer(record.counter, expectedRevision, tally);
  publish(record);
  return record.counter;
}
