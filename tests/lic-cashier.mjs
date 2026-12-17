import test from 'node:test';
import assert from 'node:assert/strict';
import { blankCash, money, cashTotal, transactionDetails, applyTransaction } from '../lic/cashier/model.mjs';
const cash = (counts = {}, loose = 0) => ({ counts: { ...blankCash().counts, ...counts }, loose });
const counter = () => ({
  status: 'open',
  balance: cash({ 100: 5 }),
  collected: 0,
  cashIn: 0,
  cashOut: 0,
  transactionCount: 0,
});
const entry = () => ({
  amounts: [{ amount: '3500', label: 'Premium' }],
  received: cash({ 500: 8 }),
  returned: cash({ 100: 5 }),
});
test('cash flow retains exact note counts and opening money across entries', () => {
  const first = applyTransaction(counter(), entry());
  assert.equal(cashTotal(first.balance), 400000);
  assert.equal(first.balance.counts[100], 0);
  assert.equal(first.balance.counts[500], 8);
  assert.equal(first.collected, 350000);
  const second = applyTransaction(first, {
    amounts: [{ amount: '600' }, { amount: '400' }],
    received: cash({ 500: 2 }),
    returned: cash(),
  });
  assert.equal(second.collected, 450000);
  assert.equal(second.cashIn, 500000);
  assert.equal(second.cashOut, 50000);
  assert.equal(second.transactionCount, 2);
  assert.equal(second.balance.counts[500], 10);
  assert.equal(cashTotal(second.balance), 500000);
});
test('shortage, overpayment and unavailable change cannot be silently saved', () => {
  const draft = entry();
  draft.returned = cash();
  assert.equal(transactionDetails(draft).difference, 50000);
  assert.throws(() => applyTransaction(counter(), draft), /Balance/);
  draft.received = cash({ 500: 6 });
  assert.equal(transactionDetails(draft).difference, -50000);
  draft.received = cash({ 500: 8 });
  draft.returned = cash({ 50: 10 });
  assert.throws(() => applyTransaction(counter(), draft), /Not enough ₹50/);
});
test('paise, invalid values and closed counters are handled explicitly', () => {
  assert.equal(money('3500.05'), 350005);
  for (const value of ['', '-1', '1.001', '1e5', 'NaN']) assert.throws(() => money(value));
  const draft = { amounts: [{ amount: '99.50' }], received: cash({ 100: 1 }), returned: cash({}, 50) };
  const initial = counter();
  initial.balance.loose = 50;
  assert.equal(cashTotal(applyTransaction(initial, draft).balance), 60000);
  assert.throws(() => applyTransaction({ ...initial, status: 'closed' }, draft), /closed/);
  draft.received.counts[100] = 1.5;
  assert.throws(() => transactionDetails(draft), /whole numbers/);
});

import { post, suggest, deficit } from '../lic/cashier/model.mjs';
test('stock search can skip a large note and falls back to an explicit shortfall', () => {
  assert.deepEqual(suggest(6000, cash({ 50: 1, 20: 3 })), cash({ 20: 3 }));
  assert.deepEqual(suggest(15000, cash({ 50: 3 })), cash({ 50: 3 }));
  for (const amount of [0, 55, 1234, 50100, 500100, 18000000])
    assert.equal(cashTotal(suggest(amount, cash({ 20: 2 }))), amount);
  const { counter: c } = post({ ...counter(), balance: cash() }, entry());
  assert(deficit(c.balance));
  assert.equal(c.balance.counts[100], -5);
  assert.equal(cashTotal(c.balance), 350000);
});
test('exchange, correction and void preserve collections and serials', () => {
  const { counter: c, row } = post(counter(), entry());
  const x = post(c, { kind: 'Exchange', received: cash({ 100: 5 }), returned: cash({ 500: 1 }) }).counter;
  assert.equal(x.collected, c.collected);
  assert.equal(cashTotal(x.balance), cashTotal(c.balance));
  const edit = {
    target: 'original',
    version: 0,
    amounts: [{ amount: '2000' }],
    received: cash({ 500: 4 }),
    returned: cash(),
  };
  const after = post(x, edit, row);
  assert.equal(after.row.sequence, 1);
  assert.equal(after.counter.collected, 200000);
  assert.throws(() => post(x, edit, { ...row, version: 1 }));
  const voided = post(
    after.counter,
    { kind: 'Void', target: 'original', version: 0, reason: 'Cancelled' },
    after.row,
  );
  assert.equal(voided.counter.collected, 0);
  assert.equal(cashTotal(voided.counter.balance), 50000);
  assert.equal(voided.counter.transactionCount, 2);
  assert.throws(() => post(voided.counter, edit, voided.row));
});

import {
  drawerTotal,
  drawerMovements,
  tallyDetails,
  reconcileDrawer,
  collectionTotal,
} from '../lic/cashier/model.mjs';
test('tally tracks skipped LIC cash and a shortage without creating or editing an entry', () => {
  const initial = { ...counter(), opening: cash({ 100: 5 }) };
  const first = post(initial, entry()).counter;
  const drift = post(first, { kind: 'Drawer in', received: cash({ 50: 2 }), returned: cash() }).counter;
  const tally = reconcileDrawer(drift, drift.revision, { licCollected: 500000, actual: 555000, atMs: 1 });
  assert.equal(tally.lastTally.expected, 560000);
  assert.equal(tally.lastTally.variance, -5000);
  assert.equal(drawerTotal(tally), 555000);
  assert.equal(drawerMovements(tally), 10000);
  assert.equal(tally.collected, 350000);
  assert.equal(collectionTotal(tally), 500000);
  assert.equal(tally.transactionCount, drift.transactionCount);
  assert.deepEqual(tally.balance, drift.balance);
  assert.equal(tally.denominationsUnverified, true);
  assert.throws(
    () => reconcileDrawer(tally, drift.revision, { licCollected: 500000, actual: 555000, atMs: 2 }),
    /changed/,
  );
  const next = post(tally, { amounts: [{ amount: '500' }], received: cash({ 500: 1 }), returned: cash() }).counter;
  assert.equal(drawerTotal(next), 605000);
  assert.equal(collectionTotal(next), 550000);
  assert.equal(tallyDetails(next, 550000, 605000).variance, -5000);
  const counted = reconcileDrawer(next, next.revision, {
    licCollected: 550000,
    actual: 605000,
    countedCash: cash({ 500: 12, 50: 1 }),
    atMs: 3,
  });
  assert.equal(counted.unallocatedCash, 0);
  assert.equal(counted.denominationsUnverified, false);
  assert.equal(drawerMovements(counted), 10000);
  assert.equal(counted.lastTally.variance, -5000);
  assert.equal(counted.transactionCount, next.transactionCount);
});
