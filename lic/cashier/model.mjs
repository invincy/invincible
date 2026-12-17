// All cash arithmetic uses integer paise; note counts are always whole numbers.
export const DENOMINATIONS = [500, 200, 100, 50, 20, 10, 5, 2, 1];
export const blankCash = () => ({ counts: Object.fromEntries(DENOMINATIONS.map((n) => [n, 0])), loose: 0 });
export function money(value) {
  const text = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) throw new Error('Enter a valid amount with up to two decimal places.');
  const [whole, fraction = ''] = text.split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(amount) || amount > 100_000_000_000) throw new Error('Amount is too large.');
  return amount;
}
export function checkCash(cash) {
  if (!cash || !Number.isSafeInteger(cash.loose) || cash.loose < 0)
    throw new Error('Enter valid miscellaneous / loose change.');
  for (const n of DENOMINATIONS) {
    if (!Number.isSafeInteger(cash.counts?.[n]) || cash.counts[n] < 0 || cash.counts[n] > 1_000_000)
      throw new Error('Note counts must be whole numbers from 0 to 10,00,000.');
  }
  if (cashTotal(cash) > 100_000_000_000) throw new Error('Cash amount is too large.');
  return cash;
}
export const cashTotal = (cash) => DENOMINATIONS.reduce((sum, n) => sum + n * 100 * cash.counts[n], cash.loose);
export function combineCash(balance, received, returned) {
  [balance, received, returned].forEach(checkCash);
  const result = blankCash();
  for (const n of DENOMINATIONS) {
    result.counts[n] = balance.counts[n] + received.counts[n] - returned.counts[n];
    if (result.counts[n] < 0)
      throw new Error(`Not enough ₹${n} notes / coins to give this change. Check opening cash and cash received.`);
  }
  result.loose = balance.loose + received.loose - returned.loose;
  if (result.loose < 0) throw new Error('Not enough miscellaneous / loose change.');
  return checkCash(result);
}
export function transactionDetails(draft) {
  if (!Array.isArray(draft.amounts) || !draft.amounts.length || draft.amounts.length > 100)
    throw new Error('Add at least one transaction amount (up to 100 per entry).');
  const amounts = draft.amounts.map((item) => ({
    amount: money(item.amount),
    label: String(item.label || '').slice(0, 120),
  }));
  if (amounts.some((item) => item.amount <= 0))
    throw new Error('Each transaction amount must be greater than zero.');
  const due = amounts.reduce((sum, item) => sum + item.amount, 0);
  if (due > 100_000_000_000) throw new Error('Transaction total is too large.');
  checkCash(draft.received);
  checkCash(draft.returned);
  const received = cashTotal(draft.received),
    returned = cashTotal(draft.returned);
  return { amounts, due, received, returned, difference: received - returned - due };
}
export function applyTransaction(counter, draft) {
  if (counter.status !== 'open') throw new Error('This counter is closed. Start a new counter.');
  const details = transactionDetails(draft);
  if (details.difference !== 0) throw new Error('Balance the cash and change before saving.');
  const balance = combineCash(counter.balance, draft.received, draft.returned);
  return {
    ...counter,
    balance,
    collected: counter.collected + details.due,
    cashIn: counter.cashIn + details.received,
    cashOut: counter.cashOut + details.returned,
    transactionCount: counter.transactionCount + 1,
  };
}

// Signed expected counts preserve unrecorded float instead of inventing opening cash.
export function move(stock, incoming, outgoing = blankCash()) {
  const next = blankCash();
  for (const n of DENOMINATIONS) next.counts[n] = stock.counts[n] + incoming.counts[n] - outgoing.counts[n];
  next.loose = stock.loose + incoming.loose - outgoing.loose;
  if (![next.loose, ...Object.values(next.counts), cashTotal(next)].every(Number.isSafeInteger))
    throw Error('Invalid drawer balance.');
  return next;
}
export const deficit = (stock) => stock.loose < 0 || Object.values(stock.counts).some((n) => n < 0);

export function suggest(paise, stock) {
  const result = blankCash();
  // Bounded subset search for ordinary change. Binary bundles limit work per tap.
  const target = Math.floor(paise / 100);
  if (target <= 5000) {
    const prev = Array(target + 1);
    prev[0] = {};
    for (const n of DENOMINATIONS) {
      let count = Math.min(stock.counts[n], Math.floor(target / n));
      for (let size = 1; count > 0; size *= 2) {
        const take = Math.min(size, count),
          value = n * take;
        count -= take;
        for (let i = target; i >= value; i--) {
          if (!prev[i] && prev[i - value]) prev[i] = { n, take, from: i - value };
        }
        if (prev[target]) break;
      }
      if (prev[target]) break;
    }
    let i = target;
    while (!prev[i]) i--;
    if (paise - i * 100 <= Math.max(0, stock.loose)) {
      result.loose = paise - i * 100;
      while (i) {
        const step = prev[i];
        result.counts[step.n] += step.take;
        i = step.from;
      }
      return result;
    }
  }
  for (const limited of [true, false]) {
    for (const n of DENOMINATIONS) {
      const take = Math.min(Math.floor(paise / (100 * n)), limited ? Math.max(0, stock.counts[n]) : Infinity);
      result.counts[n] += take;
      paise -= take * n * 100;
    }
    if (paise <= Math.max(0, stock.loose)) break;
  }
  result.loose = paise;
  return result;
}

export function post(counter, draft, prior) {
  if (counter.status !== 'open') throw Error('Counter closed.');
  const kind = draft.kind || 'Premium';
  const adjustment = ['Opening', 'Drawer in', 'Drawer out', 'Exchange'].includes(kind);
  const c = { ...counter, revision: (counter.revision || 0) + 1 };
  let row;
  if (adjustment) {
    c.movements = (c.movements || 0) + 1;
    const received = cashTotal(checkCash(draft.received)),
      returned = cashTotal(checkCash(draft.returned));
    if (kind === 'Opening' && (counter.transactionCount || counter.revision))
      throw Error('Use Drawer in after the first entry.');
    if (
      kind === 'Exchange'
        ? !received || received !== returned
        : kind === 'Drawer out'
          ? received || !returned
          : !received || returned
    )
      throw Error('Check drawer movement amounts.');
    if (kind === 'Opening') c.opening = move(c.opening, draft.received);
    row = { amounts: [], due: 0, received, returned };
  } else {
    if (draft.target) {
      if (
        !prior ||
        prior.voided ||
        (prior.kind && prior.kind !== 'Premium') ||
        (prior.version || 0) !== draft.version
      )
        throw Error('Entry changed. Review Entries.');
      c.balance = move(c.balance, prior.returnedCash, prior.receivedCash);
      c.collected -= prior.due;
      c.cashIn -= prior.received;
      c.cashOut -= prior.returned;
    }
    if (kind === 'Void' && prior && draft.reason) {
      c.voidCount = (c.voidCount || 0) + 1;
      return { counter: c, row: { ...prior, voided: true, reason: draft.reason } };
    }
    if (kind !== 'Premium') throw Error('Invalid entry.');
    row = transactionDetails(draft);
    if (row.difference) throw Error('Balance the cash and change.');
    c.collected += row.due;
    c.cashIn += row.received;
    c.cashOut += row.returned;
  }
  if (!prior) c.transactionCount++;
  c.balance = move(c.balance, draft.received, draft.returned);
  return {
    counter: c,
    row: {
      ...row,
      kind,
      receivedCash: draft.received,
      returnedCash: draft.returned,
      sequence: prior?.sequence ?? c.transactionCount,
      atMs: prior?.atMs ?? draft.atMs,
    },
  };
}

// A total-only tally leaves unallocated cash separate from real note/coin inventory.
export const drawerTotal = (c) => cashTotal(c.balance) + (c.unallocatedCash || 0);
export const drawerMovements = (c) =>
  drawerTotal(c) - cashTotal(c.opening) - c.collected - (c.tallyAdjustment || 0);

export function tallyDetails(c, licCollected, actual) {
  for (const amount of [licCollected, actual])
    if (!Number.isSafeInteger(amount) || amount < 0 || amount > 100_000_000_000)
      throw Error('Enter valid cash totals.');
  const expected = cashTotal(c.opening) + licCollected + drawerMovements(c);
  return {
    licCollected,
    recorded: c.collected,
    actual,
    expected,
    variance: actual - expected,
    before: drawerTotal(c),
    adjustment: actual - drawerTotal(c),
  };
}

export function reconcileDrawer(c, expectedRevision, { licCollected, actual, countedCash = null, atMs }) {
  if (c?.status !== 'open' || (c.revision || 0) !== expectedRevision)
    throw Error('Drawer changed. Reopen Tally Cash and count again.');
  const tally = tallyDetails(c, licCollected, actual);
  if (countedCash && cashTotal(checkCash(countedCash)) !== actual)
    throw Error('Denomination counts must match the actual cash.');
  const balance = countedCash ? structuredClone(countedCash) : c.balance;
  return {
    ...c,
    balance,
    revision: (c.revision || 0) + 1,
    unallocatedCash: actual - cashTotal(balance),
    tallyAdjustment: (c.tallyAdjustment || 0) + tally.adjustment,
    denominationsUnverified: !countedCash,
    lastTally: { ...tally, atMs, countedDenominations: !!countedCash },
  };
}

// The LIC tally is the collection baseline; subsequent recorded movements of
// customer collections change it without creating any synthetic entry.
export function collectionTotal(c) {
  return c.collected + (c.lastTally ? c.lastTally.licCollected - c.lastTally.recorded : 0);
}
