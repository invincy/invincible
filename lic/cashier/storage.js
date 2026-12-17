import { auth, db } from '../../shared/firebase-client.js';
import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { post, checkCash, reconcileDrawer } from './model.mjs?v=tally15';
const pointer = (uid) => doc(db, 'users', uid, 'licCashier', 'state');
const counterRef = (uid, id) => doc(db, 'users', uid, 'licCashCounters', id);
function guard(uid, current) {
  if (auth.currentUser?.uid !== uid || !current()) throw new Error('Account changed. Save stopped.');
}
export function watchActive(uid, next, error) {
  let stopCounter = () => {},
    disposed = false,
    sequence = 0;
  const stopPointer = onSnapshot(
    pointer(uid),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.metadata.hasPendingWrites || disposed) return;
      stopCounter();
      const token = ++sequence;
      const id = snapshot.exists() ? snapshot.data().activeId : null;
      if (!id) return next(null);
      stopCounter = onSnapshot(
        counterRef(uid, id),
        { includeMetadataChanges: true },
        (item) => {
          if (!disposed && token === sequence && !item.metadata.hasPendingWrites)
            next(item.exists() ? { ...item.data(), id } : null);
        },
        error,
      );
    },
    error,
  );
  return () => {
    disposed = true;
    stopPointer();
    stopCounter();
  };
}
export function watchCounters(uid, next, error) {
  return onSnapshot(
    query(collection(db, 'users', uid, 'licCashCounters'), orderBy('createdAtMs', 'desc')),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!snapshot.metadata.hasPendingWrites)
        next(
          snapshot.docs.map((item) => ({ ...item.data(), id: item.id })),
          snapshot.metadata.fromCache,
        );
    },
    error,
  );
}
export function watchTransactions(uid, id, next, error) {
  return onSnapshot(
    query(collection(db, 'users', uid, 'licCashCounters', id, 'transactions'), orderBy('atMs', 'desc')),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!snapshot.metadata.hasPendingWrites)
        next(snapshot.docs.map((item) => ({ ...item.data(), id: item.id })));
    },
    error,
  );
}
export async function startCounter(uid, id, opening, current) {
  checkCash(opening);
  guard(uid, current);
  return runTransaction(db, async (tx) => {
    const state = await tx.get(pointer(uid));
    const prior = await tx.get(counterRef(uid, id));
    const activeId = state.exists() ? state.data().activeId : null;
    const active = activeId ? await tx.get(counterRef(uid, activeId)) : null;
    guard(uid, current);
    if (prior.exists()) return id;
    if (active?.exists() && active.data().status === 'open')
      throw new Error('A counter is already open. Reload to resume it.');
    tx.set(counterRef(uid, id), {
      status: 'open',
      opening,
      balance: opening,
      collected: 0,
      cashIn: 0,
      cashOut: 0,
      transactionCount: 0,
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
    tx.set(pointer(uid), { activeId: id });
    return id;
  });
}
// Journal corrections separately and preserve the original serial number.
export async function saveEntry(uid, id, draft, current) {
  guard(uid, current);
  const ref = counterRef(uid, id);
  const entry = doc(db, 'users', uid, 'licCashCounters', id, 'transactions', draft.target || draft.id);
  const audit = doc(db, 'users', uid, 'licCashCounters', id, 'corrections', draft.id);
  const signature = JSON.stringify(draft);
  return runTransaction(db, async (tx) => {
    const [snap, existing, log] = await Promise.all([
      tx.get(ref),
      tx.get(entry),
      draft.target ? tx.get(audit) : null,
    ]);
    guard(uid, current);
    const retry = log || existing;
    if (retry.exists()) {
      if (retry.data().signature !== signature) throw Error('Conflicting save. Review Entries.');
      return;
    }
    const prior = existing.data();
    const { counter, row } = post(snap.data(), draft, prior);
    const version = (prior?.version || 0) + 1;
    if (prior) {
      tx.set(audit, { signature, prior, target: draft.target, at: serverTimestamp() });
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
    }
    tx.set(entry, { ...row, version, signature, at: serverTimestamp() });
    tx.set(ref, { ...counter, updatedAt: serverTimestamp() });
  });
}
export function closeCounter(uid, id, expected, actual, current) {
  checkCash(actual);
  const ref = counterRef(uid, id);
  return runTransaction(db, async (tx) => {
    const c = (await tx.get(ref)).data();
    guard(uid, current);
    if (
      c.status !== 'open' ||
      c.transactionCount !== expected.transactionCount ||
      (c.revision || 0) !== (expected.revision || 0)
    )
      throw Error('Drawer changed. Check the tally again.');
    tx.set(ref, { ...c, actual, status: 'closed', closedAtMs: Date.now(), closedAt: serverTimestamp() });
  });
}

// Copy only explicitly selected closed sessions. Keep the live account pointer intact.
// Partial uploads have no parent document and are invisible in the history query.
export async function backupGuest(uid, { counter, rows }, current) {
  if (
    counter.status !== 'closed' ||
    rows.length !== counter.transactionCount ||
    !/^[0-9a-f-]{36}$/.test(counter.id)
  )
    throw Error('Invalid guest archive.');
  const id = 'guest-' + counter.id;
  const ref = counterRef(uid, id);
  for (let i = 0; i < rows.length; i += 100) {
    guard(uid, current);
    const exists = await runTransaction(db, async (tx) => {
      if ((await tx.get(ref)).exists()) return true;
      guard(uid, current);
      for (const row of rows.slice(i, i + 100)) {
        if (!/^[0-9a-f-]{36}$/.test(row.id)) throw Error('Invalid guest entry.');
        tx.set(doc(db, 'users', uid, 'licCashCounters', id, 'transactions', row.id), row);
      }
      return false;
    });
    if (exists) return;
  }
  await runTransaction(db, async (tx) => {
    if ((await tx.get(ref)).exists()) return;
    guard(uid, current);
    tx.set(ref, { ...counter, id, source: 'guest', importedAt: serverTimestamp() });
  });
}

export async function tallyDrawer(uid, id, expectedRevision, tally, current) {
  guard(uid, current);
  const ref = counterRef(uid, id);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    guard(uid, current);
    const next = reconcileDrawer(snap.data(), expectedRevision, tally);
    tx.set(ref, { ...next, updatedAt: serverTimestamp() });
    return { ...next, id };
  });
}
