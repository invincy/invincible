const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
import {
  DENOMINATIONS as units,
  blankCash,
  money,
  cashTotal as sum,
  move,
  deficit,
  suggest,
  post,
  drawerTotal,
  drawerMovements,
  tallyDetails,
  collectionTotal,
} from './model.mjs?v=polish16';
const standalone = document.body.hasAttribute('data-public');
const preference = 'invincible.cashier.mode';
function remember(mode) {
  if (!standalone) return;
  try {
    localStorage.setItem(preference, mode);
  } catch {
    /* URL still selects the mode. */
  }
}
let mode = new URLSearchParams(location.search).get('mode');
if (standalone && !mode) {
  try {
    mode = localStorage.getItem(preference);
  } catch {
    /* Default to guest. */
  }
}
const guest = standalone && mode !== 'google';
const localURL = standalone ? './' : '../../cashier/';
function useGuest() {
  remember('guest');
  location.assign(localURL + '?mode=guest');
}
$('local').onclick = useGuest;
if (standalone) {
  $('account').hidden = !guest;
  $('account').onclick = () => (guest ? location.assign('?mode=google') : $('openMenu').click());
  if (guest) remember('guest');
}
const connection = guest
  ? import('./guest.js?v=tally15')
  : Promise.all([import('../../shared/firebase-client.js'), import('./storage.js?v=tally15')]).then(
      ([client, ledger]) => ({ ...client, ...ledger }),
    );
const api = await connection.catch((error) => {
  $('status').textContent = 'Unable to connect. Try guest mode or reload.';
  $('access').hidden = false;
  $('login').hidden = true;
  throw error;
});
const {
  observeAuth,
  storageError,
  watchActive,
  watchCounters,
  watchTransactions,
  startCounter,
  saveEntry,
  closeCounter,
  tallyDrawer,
} = api;
let loginSDK;
$('login').onclick = async () => {
  try {
    $('login').disabled = true;
    const { GoogleAuthProvider, signInWithPopup } = await (loginSDK ||
      import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'));
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(api.auth, provider);
  } catch (e) {
    $('status').textContent = 'Google sign-in incomplete. Retry or use guest mode.';
  } finally {
    $('login').disabled = false;
  }
};
const fmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const ru = (p) => fmt.format(p / 100);
const colors = ['#505f60', '#94501e', '#755482', '#096976', '#646c13', '#764738', '#415971', '#415971', '#415971'];
const parts = (c) =>
  units
    .filter((n) => c.counts[n])
    .map((n) => `₹${n} × ${c.counts[n]}`)
    .concat(c.loose ? [`Misc ${ru(c.loose)}`] : []);
const fresh = () => ({ id: crypto.randomUUID(), amounts: [], received: blankCash(), returned: blankCash() });
let lastStored = null,
  stale = false;
let user,
  session,
  active,
  counters = [],
  entries = [],
  stops = [],
  stopLog = () => {},
  epoch = 0;
let draft = fresh(),
  queue = [],
  undo = [],
  syncing = false,
  problem = '',
  locked = false,
  storageIssue = false;
// User-triggered PWA updates may reload a persisted draft, but never interrupt a write.
window.cashierCanUpdate = () => !locked && !syncing && !storageIssue && !stale;
const key = () => `invincible.cashier.draft.${user}.${session.id}`;
const open = () => session?.status === 'open';
const dirty = () =>
  draft.target || draft.amounts.length || sum(draft.received) || sum(draft.returned) || draft.typing;
const total = () => draft.amounts.reduce((s, a) => s + money(a.amount), 0);
const returnSignature = () =>
  JSON.stringify([
    total(),
    sum(draft.received),
    ...units.map((n) => draft.returned.counts[n]),
    draft.returned.loose,
  ]);
const returnConfirmed = () => draft.confirmedReturn === returnSignature();
const stock = () => {
  let balance = session.balance;
  for (const item of queue)
    if (!entries.some((e) => e.id === item.id)) balance = move(balance, item.received, item.returned);
  if (draft.original) balance = move(balance, draft.original.returnedCash, draft.original.receivedCash);
  return move(balance, draft.received);
};
function status() {
  if (stale) return;
  $('tally').disabled = !open() || !!dirty() || !!queue.length || locked || storageIssue;
  $('sessionCollected').textContent = ru(collectionTotal(session));
  $('sessionDrawer').textContent = ru(drawerTotal(session));
  $('status').textContent = storageIssue
    ? 'Device storage full or unavailable. Save paused.'
    : problem ||
      (guest
        ? `Guest · Saved on device`
        : queue.length
          ? `${queue.length} saved on device · ${navigator.onLine ? 'Syncing…' : 'Offline'}`
          : navigator.onLine
            ? `${open() ? 'Counter open' : 'Closed'} · Saved`
            : 'Offline · Drafts on device');
  $('retry').hidden = !(problem || storageIssue);
}
function conflict() {
  stale = true;
  locked = true;
  pad.onclose = null;
  pad.close();
  sheet.close();
  premiumEditor.close();
  $('work').hidden = true;
  $('status').textContent = 'This counter changed in another tab. Reload to resume the latest draft.';
  $('retry').hidden = false;
  $('retry').textContent = 'Reload';
}
window.addEventListener('storage', (e) => {
  if (open() && (e.key === key() || e.key === null) && localStorage.getItem(key()) !== lastStored) conflict();
});
function persist(next = draft, pending = queue) {
  try {
    if (stale || localStorage.getItem(key()) !== lastStored) {
      conflict();
      return false;
    }
    const value = JSON.stringify({ ...next, pending });
    localStorage.setItem(key(), value);
    lastStored = value;
    storageIssue = false;
    return true;
  } catch {
    storageIssue = true;
    status();
    return false;
  }
}
function change(fn, reset = true, continued = false) {
  if (!continued) undo.push(structuredClone(draft));
  if (undo.length > 40) undo.shift();
  fn();
  if (reset) draft.manual = false;
  delete draft.confirmedReturn;
  render();
  persist();
}
function row(n) {
  const button = (x) =>
    `<button data-by="${x}" aria-label="₹${n} ${x < 0 ? 'minus one' : 'plus ' + x}">${x < 0 ? '−' : x === 1 ? '+' : '+' + x}</button>`;
  return `<div class="step" style="--t:${colors[units.indexOf(n)]}" data-note="${n}">
    <b>₹${n}</b>
    ${button(-1)}
    <input class="count" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off"
      aria-label="₹${n} count" placeholder="0" value="0">
    ${button(1)}<span></span>
  </div>`;
}
$('notes').innerHTML = units.slice(0, 6).map(row).join('');
for (const field of $('notes').querySelectorAll('.count')) field.inputMode = 'none';
function paint(root, cash) {
  for (const el of root.querySelectorAll('[data-note]')) {
    const n = +el.dataset.note,
      v = cash.counts[n];
    const field = el.querySelector('.count');
    if (document.activeElement !== field || Number(field.value) !== v) field.value = String(v);
    field.style.fontSize = v > 99999 ? '11px' : v > 9999 ? '13px' : '';
    const label = el.querySelector('span');
    label.textContent = ru(n * v * 100);
    label.style.fontSize = label.textContent.length > 7 ? '.73em' : '';
  }
}
function render() {
  if (!session || stale) return;
  status();
  $('work').hidden = !open();
  $('closed').hidden = open();
  if (!open()) {
    entering = false;
    if (premiumEditor.open) premiumEditor.close();
    $('closed').innerHTML =
      '<h2>Counter closed</h2><b>' +
      ru(collectionTotal(session)) +
      ' collected</b><button id="report">Day-end report</button><button class="primary" id="new">New counter</button>';
    if (active?.status === 'open') $('new').textContent = 'Back to open counter';
    $('report').onclick = () => report(session.actual);
    $('new').onclick = () => (active?.status === 'open' ? choose(active) : start());
    return;
  }
  const due = total(),
    paid = sum(draft.received),
    diff = paid - due;
  if (entering && !premiumEditor.open) premiumEditor.showModal();
  if (!entering && premiumEditor.open) premiumEditor.close();
  syncPad();
  $('heading').textContent = draft.target ? 'Editing #' + draft.serial : 'Total to collect';
  $('total').textContent = ru(due);
  if (entering) updateEntry();
  $('collectLabel').textContent = draft.target ? 'Edit #' + draft.serial : 'To collect';
  $('dueAmount').textContent = draft.typing ? 'Resume premium' : due ? ru(due) : 'Add premium';
  $('add').classList.toggle('ready', !due && !draft.typing);
  if (draft.typing) $('collectLabel').textContent = 'Unadded ₹' + draft.typing;
  $('premiumList').textContent =
    draft.amounts.length > 1
      ? draft.amounts
          .slice(0, 4)
          .map((a) => ru(money(a.amount)))
          .join(' + ') + (draft.amounts.length > 4 ? ' + ' + (draft.amounts.length - 4) + ' more' : '')
      : '';
  $('chips').innerHTML = draft.amounts
    .map(
      (a, i) =>
        `<button data-remove="${i}" aria-label="Remove premium ${esc(a.amount)}">${ru(money(a.amount))} ×</button>`,
    )
    .join('');
  $('chips').scrollLeft = $('chips').scrollWidth;
  $('undo').disabled = !undo.length;
  $('clear').textContent = draft.target ? 'Cancel edit' : 'Clear';
  paint($('notes'), draft.received);
  step($('notes'), draft.received, change);
  $('coin').textContent = 'Coins ' + ru([1, 2, 5].reduce((s, n) => s + 100 * n * draft.received.counts[n], 0));
  $('misc').textContent = 'Misc ' + ru(draft.received.loose);
  $('pieces').textContent = units.slice(0, 6).reduce((s, n) => s + draft.received.counts[n], 0) + ' notes';
  $('received').textContent = ru(paid);
  const available = stock();
  if (!draft.manual) draft.returned = due && diff > 0 ? suggest(diff, available) : blankCash();
  const mismatch = sum(draft.returned) !== diff;
  const warn =
    units.some((n) => draft.returned.counts[n] > Math.max(0, available.counts[n])) ||
    draft.returned.loose > Math.max(0, available.loose);
  const card = $('change');
  card.hidden = !due;
  $('cashHint').hidden = !!due;
  const label = diff < 0 ? 'Short by' : mismatch ? 'Change mismatch' : diff ? 'Return change' : 'Exact amount';
  card.style.setProperty('--tone', diff < 0 ? 'var(--amber)' : mismatch ? 'var(--error)' : 'var(--success)');
  const pills = units
    .filter((n) => draft.returned.counts[n])
    .map((n) => `<i style="background:${colors[units.indexOf(n)]}">₹${n} × ${draft.returned.counts[n]}</i>`);
  if (draft.returned.loose) pills.push('Misc ' + ru(draft.returned.loose));
  const mix = pills.slice(0, 2).join('') + (pills.length > 2 ? ' +' + (pills.length - 2) : '');
  const detail =
    diff < 0 ? '' : mismatch ? 'Entered ' + ru(sum(draft.returned)) + ' · Edit' : diff ? mix : 'No change due';
  card.innerHTML = !due
    ? ''
    : `<span>${label}${diff > 0 ? ' ›' : ''}</span><b>${ru(Math.abs(diff))}</b><span class="mix">${detail}</span>${warn ? '<small>Not in tracked stock</small>' : session.denominationsUnverified && diff > 0 ? '<small>Drawer mix unverified</small>' : ''}`;
  card.classList.toggle('large', ru(Math.abs(diff)).length > 9);
  $('received').classList.toggle('large', ru(paid).length > 9);
  card.disabled = !due || diff < 0 || (!diff && !mismatch);
  const pendingReturn = due > 0 && diff > 0 && !returnConfirmed();
  const returnButton = $('returnCash');
  returnButton.disabled = card.disabled;
  returnButton.dataset.state =
    due && diff > 0 ? (mismatch ? 'mismatch' : pendingReturn ? 'pending' : 'confirmed') : 'idle';
  $('returnAmount').textContent = ru(due ? Math.max(0, diff) : 0);
  $('returnStatus').textContent = !due
    ? 'Add premium first'
    : diff < 0
      ? 'Cash still short'
      : mismatch
        ? 'Adjust return'
        : pendingReturn
          ? 'Tap to confirm'
          : diff > 0
            ? '✓ Confirmed'
            : 'No change due';
  $('nextTransaction').textContent = pendingReturn
    ? 'Confirm return first'
    : draft.target
      ? 'Save correction'
      : 'Save & Next →';
  $('nextTransaction').disabled = !due || mismatch || pendingReturn || locked || !!draft.typing;
}
function dialog(el, title, body) {
  el.innerHTML = `<header><h2>${title}</h2><button aria-label="Dismiss">×</button></header>${body}<small class="bad" role="alert"></small>`;
  el.querySelector('header button').onclick = () => el.close();
  if (!el.open) el.showModal();
  el.scrollTop = 0;
}
const sheet = $('sheet'),
  pad = $('pad'),
  premiumEditor = $('premiumEditor');
function keypad(title, initial, accept) {
  finishCount();
  let str = String(initial || ''),
    replace = true;
  dialog(
    pad,
    title,
    '<output></output><div class="grid" id="miscKeys"></div><button class="primary" id="confirmMisc">Done</button>',
  );
  const show = () => (pad.querySelector('output').textContent = '₹' + (str || 0));
  function type(k) {
    let value = k === '⌫' ? str.slice(0, -1) : (replace ? '' : str) + k;
    if (!/^\d{0,10}(\.\d{0,2})?$/.test(value)) return;
    replace = false;
    str = value.startsWith('.') ? '0' + value : value;
    show();
  }
  buildKeys('miscKeys', true, type);
  $('confirmMisc').onclick = () => {
    try {
      accept(money(str || 0));
      pad.close();
    } catch (e) {
      pad.querySelector('.bad').textContent = e.message;
    }
  };
  pad.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('confirmMisc').click();
    } else if (/^[0-9.]$/.test(e.key) || e.key === 'Backspace') {
      e.preventDefault();
      type(e.key === 'Backspace' ? '⌫' : e.key);
    }
  };
  show();
}
let entering = false,
  selected = 0;
function buildKeys(id, decimal, handler) {
  for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', decimal ? '.' : '00', '0', '⌫']) {
    const button = document.createElement('button');
    button.textContent = key;
    if (key === '⌫') button.setAttribute('aria-label', 'Backspace');
    button.onclick = () => handler(key);
    $(id).append(button);
  }
}
function updateEntry() {
  const s = draft.typing || '';
  $('amount').textContent = '₹' + (s || '0');
  const preview = Number(s);
  $('total').textContent = ru(total() + Math.round(preview * 100));
  $('reference').value = draft.reference || '';
  $('again').disabled = !s;
  $('done').disabled = false;
  $('done').textContent = s ? 'Add & done' : 'Done';
  $('cashFirst').textContent = '← Back';
}
function premiumDigit(k) {
  const previous = draft.typing || '';
  let value = k === '⌫' ? previous.slice(0, -1) : previous + k;
  if (!/^\d{0,10}(\.\d{0,2})?$/.test(value)) return;
  draft.typing = value.startsWith('.') ? '0' + value : value;
  $('issue').textContent = '';
  updateEntry();
  persist();
}
function premium() {
  finishCount();
  entering = true;
  selected = 0;
  $('issue').textContent = '';
  $('memo').open = !!draft.reference;
  render();
}
function countCash() {
  entering = false;
  selected = 0;
  render();
}
function addAmount(again) {
  try {
    if (!draft.typing && !again) return countCash();
    const v = money(draft.typing || 0);
    if (!v || draft.amounts.length >= 100 || total() + v > 1e11)
      throw Error('Enter a positive premium within the limit.');
    const label = draft.reference || '';
    draft.reference = '';
    draft.typing = '';
    $('memo').open = false;
    $('issue').textContent = '';
    entering = again;
    change(() => draft.amounts.push({ amount: String(v / 100), label }));
  } catch (e) {
    $('issue').textContent = e.message;
  }
}
$('reference').oninput = (e) => {
  draft.reference = e.target.value;
  persist();
};
$('again').onclick = () => addAmount(true);
$('done').onclick = () => addAmount(false);
$('cashFirst').onclick = countCash;
premiumEditor.addEventListener('cancel', (event) => {
  event.preventDefault();
  countCash();
});
buildKeys('premiumKeys', true, premiumDigit);
document.addEventListener('keydown', (e) => {
  if (
    !entering ||
    $('work').hidden ||
    sheet.open ||
    pad.open ||
    e.target.tagName === 'INPUT' ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey
  )
    return;
  if (
    e.key === 'Enter' &&
    e.target.tagName === 'BUTTON' &&
    e.target.matches(':focus-visible') &&
    !e.target.closest('#premiumKeys')
  )
    return;
  if (e.key === 'Enter' || e.key === '+') addAmount(e.key === '+');
  else if (/^[0-9.]$/.test(e.key) || e.key === 'Backspace') premiumDigit(e.key === 'Backspace' ? '⌫' : e.key);
  else return;
  e.preventDefault();
});
const selectedField = () => $('notes').querySelector('[data-note="' + selected + '"] .count');
function syncPad() {
  $('numberPad').hidden = !selected;
  $('finishCount').hidden = !selected;
  $('unit').textContent = '₹' + selected;

  $('dock').classList.toggle('typing', !!selected);
  for (const row of $('notes').children) row.classList.toggle('active', Number(row.dataset.note) === selected);
}
function finishCount() {
  selectedField()?.blur();
  selected = 0;
  syncPad();
}
$('finishCount').onclick = finishCount;
function focusCount(n) {
  selected = n;
  syncPad();
  const field = selectedField();
  if (document.activeElement !== field) field.focus({ preventScroll: true });
}
$('numberPad').onpointerdown = (e) => {
  if (e.target.closest('button')) e.preventDefault();
};
buildKeys('digits', false, (k) => {
  const field = selectedField();
  if (!field) return;
  const replace = !!field.dataset.replace;
  const from = replace && k !== '⌫' ? 0 : field.selectionStart;
  const to = replace && k !== '⌫' ? field.value.length : field.selectionEnd;
  const start = k === '⌫' && from === to ? Math.max(0, from - 1) : from;
  const value = field.value.slice(0, start) + (k === '⌫' ? '' : k) + field.value.slice(to);
  if (Number(value) > 1000000) return;
  field.value = value.replace(/^0+(?=\d)/, '');
  field.dataset.replace = '';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  const caret = start + (k === '⌫' ? 0 : k.length) - (value.length - field.value.length);
  field.setSelectionRange(Math.max(0, caret), Math.max(0, caret));
});
for (const n of [1, 5, 10, 50, 100]) {
  const b = document.createElement('button');
  b.textContent = '+' + n;
  b.dataset.bundle = n;
  b.onclick = () => {
    if (!selected || draft.received.counts[selected] + n > 1000000) return;
    change(() => {
      draft.received.counts[selected] += n;
    });
    const field = selectedField();
    field.dataset.changed = '';
    field.dataset.replace = 'yes';
    field.setSelectionRange(field.value.length, field.value.length);
  };
  $('bundles').append(b);
}
$('add').onclick = premium;
$('premium').onclick = (event) => {
  const chip = event.target.closest('[data-remove]');
  if (chip) {
    change(() => draft.amounts.splice(Number(chip.dataset.remove), 1));
    return;
  }
};
$('undo').onclick = () => {
  finishCount();
  if (undo.length) {
    draft = undo.pop();
    render();
    persist();
  }
};
$('clear').onclick = () => {
  finishCount();
  if (draft.target) {
    draft = fresh();
    undo = [];
    render();
    persist();
  } else change(() => (draft = fresh()));
};
function step(root, cash, update) {
  const note = (el) => Number(el.closest('[data-note]').dataset.note);
  root.onpointerdown = (e) => {
    if (selected && root === $('notes') && e.target.closest('[data-by]')) e.preventDefault();
  };
  root.onclick = (e) => {
    const b = e.target.closest('[data-by]');
    if (!b) {
      const row = e.target.closest('[data-note]');
      if (row && root === $('notes')) focusCount(Number(row.dataset.note));
      return;
    }
    const n = note(b);
    if (root === $('notes') && selected) focusCount(n);
    if (selected && root === $('notes')) {
      selectedField().dataset.changed = '';
      selectedField().dataset.replace = 'yes';
    }
    update(() => {
      cash.counts[n] = Math.max(0, Math.min(1000000, cash.counts[n] + Number(b.dataset.by)));
    });
  };
  const onFieldFocus = ({ target: field }) => {
    if (!field.matches('.count')) return;
    if (root === $('notes')) {
      selected = note(field);
      syncPad();
    }
    if (field.value === '0') field.value = '';
    field.setSelectionRange(field.value.length, field.value.length);
    field.dataset.replace = 'yes';
    field.dataset.changed = '';
  };
  root.onbeforeinput = (e) => {
    const field = e.target;
    if (!field.matches('.count')) return;
    if (field.dataset.replace && e.inputType?.startsWith('insert')) field.select();
    field.dataset.replace = '';
  };
  root.oninput = ({ target: field }) => {
    if (!field.matches('.count')) return;
    const n = note(field),
      value = Number(field.value);
    if (!/^\d*$/.test(field.value) || value > 1000000) {
      field.value = String(cash.counts[n]);
      return;
    }
    if (value === cash.counts[n]) return;
    // One undo step for a whole typed count, even though every digit is persisted.
    update(
      () => {
        cash.counts[n] = value;
      },
      true,
      !!field.dataset.changed,
    );
    field.dataset.changed = 'yes';
  };
  root.onkeydown = (e) => {
    if (!e.target.matches('.count')) return;
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      if (root === $('notes')) finishCount();
      else e.target.blur();
    }
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) e.target.dataset.replace = '';
  };
  const blurCount = ({ target: field }) => {
    if (!field.matches('.count')) return;
    field.value = String(cash.counts[note(field)]);
  };
  for (const field of root.querySelectorAll('.count')) {
    field.onfocus = onFieldFocus;
    field.onblur = blurCount;
    field.onpointerdown = () => {
      field.dataset.replace = '';
    };
  }
}
function adjust(title, cash, coins = false) {
  finishCount();
  dialog(
    sheet,
    title,
    `<div id="adjust">${units
      .slice(coins ? 6 : 0)
      .map(row)
      .join(
        '',
      )}</div>${coins ? '' : '<button id="loose"></button><button id="auto">Use suggestion</button>'}<b id="adjusted"></b><button id="accept" class="primary">Done</button>`,
  );
  const refresh = () => {
    paint($('adjust'), cash);
    $('adjusted').textContent = coins
      ? 'Coins ' + $('coin').textContent.slice(6)
      : ru(sum(cash)) + ' of ' + ru(sum(draft.received) - total());
    if (!coins) {
      $('loose').textContent = 'Misc ' + ru(cash.loose);
      const required = sum(draft.received) - total();
      $('accept').textContent = 'Confirm returned ' + ru(Math.max(0, required));
      $('accept').disabled = sum(cash) !== required || required < 0;
    }
  };
  step($('adjust'), cash, (fn, reset, continued) => {
    change(
      () => {
        fn();
        if (!coins) draft.manual = true;
        else draft.coins = [];
      },
      coins,
      continued,
    );
    refresh();
  });
  if (!coins) {
    $('loose').onclick = () =>
      keypad('Misc change', cash.loose / 100, (v) => {
        change(() => {
          cash.loose = v;
          draft.manual = true;
        }, false);
        refresh();
      });
    $('auto').onclick = () => {
      change(() => {
        Object.assign(cash, suggest(Math.max(0, sum(draft.received) - total()), stock()));
        draft.manual = true;
      }, false);
      refresh();
    };
  }
  $('accept').onclick = () => {
    if (!coins) {
      if (sum(cash) !== sum(draft.received) - total()) return;
      draft.manual = true;
      draft.confirmedReturn = returnSignature();
      persist();
      render();
    }
    sheet.close();
  };
  refresh();
}
$('coin').onclick = () => adjust('Coins', draft.received, true);
$('change').onclick = $('returnCash').onclick = () => adjust('Return change', draft.returned);
$('misc').onclick = () =>
  keypad('Misc received', draft.received.loose / 100, (v) => change(() => (draft.received.loose = v)));
function message(e) {
  return e.code ? storageError(e) : e.message;
}
async function flush() {
  if (stale || syncing || !queue.length || (!guest && !navigator.onLine)) return;
  const token = epoch,
    id = session.id;
  syncing = true;
  problem = '';
  status();
  try {
    while (queue.length && token === epoch) {
      await saveEntry(user, id, queue[0], () => token === epoch);
      if (token !== epoch) return;
      if (!persist(draft, queue.slice(1))) break;
      queue.shift();
      status();
    }
  } catch (e) {
    if (token === epoch) {
      problem = 'Pending sync · ' + message(e);
      status();
    }
  } finally {
    if (token === epoch) syncing = false;
  }
}
window.addEventListener('online', () => {
  if (session) {
    status();
    flush();
  }
});
window.addEventListener('offline', () => {
  if (session) status();
});
$('nextTransaction').onclick = () => {
  if (locked || !open() || entering || draft.typing || (sum(draft.received) > total() && !returnConfirmed()))
    return;
  const record = { ...draft, atMs: Date.now() };
  delete record.original;
  delete record.coins;
  delete record.confirmedReturn;
  try {
    post(session, record, record.target ? entries.find((e) => e.id === record.target) : null);
    const next = fresh(),
      pending = [...queue, record];
    if (!persist(next, pending)) return;
    draft = next;
    queue = pending;
    undo = [];
    entering = false;
    selected = 0;
    render();
    $('add').focus({ preventScroll: true });
    flush();
  } catch (e) {
    $('status').textContent = e.message;
  }
};
const fail = (e) => {
  $('status').textContent = message(e);
  $('retry').hidden = false;
};
$('retry').onclick = () => {
  if (!session || stale) return location.reload();
  if (storageIssue && !persist()) return;
  problem = '';
  status();
  flush();
};
function choose(c, showEntries = false) {
  ++epoch;
  stopLog();
  pad.onclose = null;
  sheet.close();
  pad.close();
  premiumEditor.close();
  session = c;
  entries = [];
  undo = [];
  queue = [];
  draft = fresh();
  syncing = false;
  problem = '';
  locked = false;
  const token = epoch;
  try {
    stale = false;
    storageIssue = false;
    $('retry').textContent = 'Retry';
    lastStored = localStorage.getItem(key());
    const saved = JSON.parse(lastStored);
    if (saved) {
      const { pending = [], ...rest } = saved;
      queue = pending;
      draft = rest;
      draft.amounts = draft.amounts.filter((a) => a.amount !== '');
      draft.manual ??= !!sum(draft.returned);
    }
    entering = false;
    selected = 0;
    render();
  } catch (e) {
    $('work').hidden = true;
    fail(Error('Cannot read local draft. Check device storage.'));
    return;
  }
  stopLog = watchTransactions(
    user,
    c.id,
    (items) => {
      if (epoch !== token) return;
      entries = items.sort((a, b) => b.sequence - a.sequence);
      if (showEntries) {
        showEntries = false;
        if (!sheet.open && !pad.open) $('entriesButton').click();
      }
    },
    (e) => {
      if (epoch === token) fail(e);
    },
  );
  flush();
}
async function start() {
  if (locked || !user) return;
  const token = epoch;
  locked = true;
  try {
    const id = await startCounter(user, crypto.randomUUID(), blankCash(), () => epoch === token);
    if (token === epoch)
      choose(
        active?.id === id
          ? active
          : {
              id,
              status: 'open',
              balance: blankCash(),
              opening: blankCash(),
              collected: 0,
              cashIn: 0,
              cashOut: 0,
              transactionCount: 0,
            },
      );
  } catch (e) {
    if (token === epoch) fail(e);
  } finally {
    if (token === epoch) locked = false;
  }
}
observeAuth((account) => {
  stops.forEach((stop) => stop());
  stopLog();
  stops = [];
  stale = false;
  ++epoch;
  const owner = (user = account?.uid);
  session = active = null;
  counters = [];
  entries = [];
  draft = fresh();
  queue = [];
  undo = [];
  locked = syncing = storageIssue = false;
  pad.onclose = null;
  entering = false;
  premiumEditor.close();
  for (const d of [pad, sheet]) {
    d.close();
    d.replaceChildren();
  }
  $('work').hidden = $('closed').hidden = $('retry').hidden = true;
  $('access').hidden = !!owner;
  if (standalone && !guest) {
    $('account').hidden = !owner;
    $('account').textContent = 'Account';
    $('account').title = account?.email || 'Google account';
    if (owner) remember('google');
  }
  $('entriesButton').disabled = !owner;
  $('status').textContent = owner ? 'Loading…' : 'Google keeps your history across devices.';
  if (!owner) {
    loginSDK = import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js');
    loginSDK.catch(() => {
      loginSDK = null;
    });
    return;
  }
  const valid = () => user === owner && stops === listeners;
  const listeners = stops;
  const error = (e) => {
    if (valid()) fail(e);
  };
  stops.push(
    watchCounters(
      owner,
      (items) => {
        if (!valid()) return;
        counters = items;
        const current = items.find((c) => c.id === session?.id);
        if (current && current.id !== active?.id) {
          session = current;
          render();
        }
      },
      error,
    ),
  );
  stops.push(
    watchActive(
      owner,
      (c) => {
        if (!valid()) return;
        active = c;
        if (!session) {
          if (c && (guest || c.status === 'open')) choose(c);
          else start();
        } else if (c?.id === session.id) {
          session = c;
          if (!open()) {
            pad.onclose = null;
            pad.close();
            sheet.close();
          }
          render();
        }
      },
      error,
    ),
  );
}).catch((e) => {
  if (!guest) $('access').hidden = false;
  fail(e);
});

const when = (t) =>
  new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const breakdown = (e) =>
  `${e.amounts.map((a) => ru(a.amount) + ' ' + esc(a.label)).join(' + ')}<p>In · ${parts(e.receivedCash).join(', ') || '—'}</p><p>Out · ${parts(e.returnedCash).join(', ') || '—'}</p>`;
$('entriesButton').onclick = () => {
  finishCount();
  if (!session || stale) return;
  const sessions = counters.map((c) => (c.id === active?.id ? active : c));
  if (!sessions.some((c) => c.id === session.id)) sessions.unshift(session);
  const history =
    '<label for="history">Session history</label><select id="history" ' +
    (queue.length || locked ? 'disabled' : '') +
    '>' +
    sessions
      .map(
        (c, i) =>
          `<option value="${i}" ${c.id === session.id ? 'selected' : ''}>${when(c.createdAtMs)} · ${c.status === 'open' ? 'Open' : 'Closed'} · ${ru(collectionTotal(c))}</option>`,
      )
      .join('') +
    '</select>';
  const rows = entries.map(
    (
      e,
      i,
    ) => `<details class="entryRow"><summary><span><strong>${e.voided ? 'Voided' : e.kind || 'Premium'}</strong><small>#${e.sequence} · ${when(e.atMs)}</small></span><b>${ru(e.due || e.received || e.returned)}</b></summary>
    ${breakdown(e)}${(e.history || []).map((h) => `<details><summary>${esc(h.reason)} · ${when(h.atMs)}</summary>${breakdown(h)}</details>`).join('')}
    ${open() && !queue.length && !dirty() && !e.voided && e.due ? `<div class="line"><button data-edit="${i}">Edit</button><button data-void="${i}">Void</button></div>` : ''}</details>`,
  );
  dialog(
    sheet,
    'Cash entries',
    '<div class="entryTotal"><small>Amount collected</small><strong>' +
      ru(collectionTotal(session)) +
      '</strong><small>' +
      session.transactionCount +
      ' recorded entries' +
      (session.lastTally ? ' · Includes tally difference' : '') +
      '</small></div>' +
      history +
      queue.map((e) => '<b>Pending · ' + (e.kind || ru(sum(e.received) - sum(e.returned))) + '</b>').join('') +
      (dirty() ? '<small>Finish or clear this draft to edit past entries.</small>' : '') +
      (rows.join('') || 'No synced entries'),
  );
  $('history').onchange = (e) => choose(sessions[e.target.value], true);
  sheet.querySelectorAll('[data-edit],[data-void]').forEach(
    (b) =>
      (b.onclick = () => {
        const e = entriesAtOpen[b.dataset.edit ?? b.dataset.void];
        const target = { target: e.id, serial: e.sequence, version: e.version || 0 };
        if (b.dataset.edit !== undefined) {
          draft = {
            ...fresh(),
            ...target,
            original: { receivedCash: e.receivedCash, returnedCash: e.returnedCash },
            amounts: e.amounts.map((a) => ({ ...a, amount: String(a.amount / 100) })),
            received: structuredClone(e.receivedCash),
            returned: structuredClone(e.returnedCash),
            manual: true,
          };
          undo = [];
          entering = false;
          selected = 0;
          sheet.close();
          render();
          persist();
        } else {
          dialog(
            sheet,
            'Void #' + e.sequence + '?',
            '<p>Reverse the recorded cash movement.</p><button>Wrong amount</button><button>Cancelled</button>',
          );
          sheet
            .querySelectorAll(':scope > button')
            .forEach(
              (reason) =>
                (reason.onclick = () => enqueue({ ...target, kind: 'Void', reason: reason.textContent })),
            );
        }
      }),
  );
  const entriesAtOpen = entries;
};
function enqueue(data) {
  const entry = { ...fresh(), ...data, atMs: Date.now() };
  try {
    post(session, entry, entry.target ? entries.find((e) => e.id === entry.target) : null);
    if (!persist(draft, [...queue, entry])) throw Error('Device storage unavailable');
    queue.push(entry);
    sheet.close();
    render();
    flush();
  } catch (e) {
    sheet.querySelector('.bad').textContent = e.message;
  }
}
function grid(labels, initial, refresh) {
  const values = labels.map(() => blankCash());
  const keys = [...units, 'loose'];
  const html = keys
    .map(
      (n) =>
        `<div class="line"><b>${n === 'loose' ? 'Misc ₹' : '₹' + n}</b>${initial ? '<span>' + (n === 'loose' ? ru(initial.loose) : initial.counts[n]) + '</span>' : ''}${labels.map((l, i) => `<input aria-label="${l} ${n}" data-col="${i}" data-n="${n}" inputmode="${n === 'loose' ? 'decimal' : 'numeric'}" placeholder="0">`).join('')}<small></small></div>`,
    )
    .join('');
  sheet.insertAdjacentHTML('afterbegin', '<div id="matrix">' + html + '</div>');
  sheet.querySelector('header').after($('matrix'));
  $('matrix').insertAdjacentHTML('beforebegin', '<b>' + labels.join(' / ') + '</b>');
  const update = () => {
    let valid = true;
    $('matrix')
      .querySelectorAll('input')
      .forEach((el) => {
        const n = el.dataset.n,
          c = values[el.dataset.col];
        try {
          const v = money(el.value || 0);
          if (n === 'loose') c.loose = v;
          else if (v % 100 || v > 1e8) throw Error();
          else c.counts[n] = v / 100;
          if (initial)
            el.nextElementSibling.textContent = ru(
              n === 'loose' ? v - initial.loose : (v / 100 - initial.counts[n]) * n * 100,
            );
        } catch {
          valid = false;
        }
      });
    $('go').disabled = !valid;
    $('balance').textContent = valid ? refresh(...values) : 'Check count values';
  };
  $('matrix').oninput = update;
  update();
  return values;
}
function movement(kind) {
  dialog(sheet, kind, '<b id="balance"></b><button class="primary" id="go">Record movement</button>');
  const [a, b] = grid(
    kind === 'Exchange' ? ['In', 'Out'] : [kind],
    null,
    (x, y) => ru(sum(x)) + (y ? ' in · ' + ru(sum(y)) + ' out' : ''),
  );
  $('go').onclick = () =>
    enqueue({
      kind,
      received: kind === 'Drawer out' ? blankCash() : a,
      returned: kind === 'Drawer out' ? a : b || blankCash(),
    });
}

function tally() {
  if (!open() || dirty() || queue.length || locked || stale) return;
  finishCount();
  const c = session,
    token = epoch,
    revision = c.revision || 0;
  const counts = [...units, 'loose']
    .map(
      (n) =>
        `<label><span>${n === 'loose' ? 'Misc ₹' : '₹' + n}</span><input aria-label="Actual ${n}" data-tally-note="${n}" inputmode="${n === 'loose' ? 'decimal' : 'numeric'}" placeholder="0"></label>`,
    )
    .join('');
  dialog(
    sheet,
    'Tally cash',
    `
    <div class="tallyIntro"><small>Current collection</small><strong>${ru(collectionTotal(c))}</strong></div>
    <label class="tallyField">LIC cash collected <span class="moneyField"><span>₹</span><input id="licTotal" inputmode="decimal" placeholder="0" autocomplete="off"></span></label>
    <label class="tallyField">Physical cash in drawer <span class="moneyField"><span>₹</span><input id="physicalTotal" inputmode="decimal" placeholder="0" autocomplete="off"></span></label>
    <label class="tallyToggle"><input type="checkbox" id="tallyUseNotes"> Count by denomination</label>
    <div id="tallyNotes" hidden>${counts}</div>
    <div id="tallyResult" aria-live="polite"></div>
    <small id="tallyHint">Cash total only · note counts remain estimated.</small>
    <button class="primary" id="applyTally" disabled>Apply tally</button>
    <small class="tallyFinePrint">Updates collection and drawer totals. Keeps your entries intact.</small>`,
  );
  let data = null;
  const refresh = () => {
    data = null;
    const useNotes = $('tallyUseNotes').checked;
    $('tallyNotes').hidden = !useNotes;
    $('physicalTotal').readOnly = useNotes;
    $('tallyHint').textContent = useNotes
      ? 'Actual counts will replace estimated stock.'
      : 'Cash total only · note counts remain estimated.';
    try {
      const lic = money($('licTotal').value);
      let countedCash = null,
        actual;
      if (useNotes) {
        countedCash = blankCash();
        for (const el of $('tallyNotes').querySelectorAll('input')) {
          const n = el.dataset.tallyNote,
            v = money(el.value || 0);
          if (n === 'loose') countedCash.loose = v;
          else {
            if (v % 100 || v > 1e8) throw Error('Enter whole note counts.');
            countedCash.counts[n] = v / 100;
          }
        }
        actual = sum(countedCash);
        $('physicalTotal').value = String(actual / 100);
      } else actual = money($('physicalTotal').value);
      const t = tallyDetails(c, lic, actual);
      $('tallyResult').innerHTML =
        varianceMarkup(t.variance, 'LIC cash vs physical cash') +
        reportLine('Expected drawer', ru(t.expected)) +
        reportLine('Physical drawer', ru(t.actual)) +
        reportLine('LIC vs recorded entries', ru(t.licCollected - t.recorded));
      data = { licCollected: lic, actual, countedCash, atMs: Date.now() };
    } catch {
      $('tallyResult').innerHTML =
        '<small>Enter both amounts to see your cash variance. Opening float and drawer movements are included automatically.</small>';
    }
    $('applyTally').disabled = !data;
  };
  sheet.querySelectorAll('input').forEach((el) => el.addEventListener('input', refresh));
  $('tallyUseNotes').onchange = refresh;
  $('applyTally').onclick = async () => {
    if (!data || locked || token !== epoch || dirty() || queue.length) return;
    locked = true;
    $('applyTally').disabled = true;
    const inputs = [...sheet.querySelectorAll('input')];
    inputs.forEach((el) => (el.disabled = true));
    const snapshot = data;
    try {
      const adjusted = await tallyDrawer(user, c.id, revision, snapshot, () => token === epoch && !stale);
      if (token !== epoch) return;
      session = adjusted;
      sheet.close();
      render();
      report();
    } catch (e) {
      if (token === epoch && sheet.open) {
        sheet.querySelector('.bad[role=alert]').textContent = message(e);
        inputs.forEach((el) => (el.disabled = false));
        $('applyTally').disabled = false;
      }
    } finally {
      if (token === epoch) {
        locked = false;
        render();
      }
    }
  };
  refresh();
}
$('tally').onclick = tally;

function summary(c, actual) {
  const valid = c.transactionCount - (c.voidCount || 0) - (c.movements || 0);
  return [
    'Cashier · ' + when(c.createdAtMs || Date.now()),
    'Opening ' + ru(sum(c.opening)),
    'Collected ' + ru(collectionTotal(c)),
    'Recorded transactions ' + ru(c.collected) + ' · ' + valid + ' valid · ' + (c.voidCount || 0) + ' void',
    'Drawer adjustments (net) ' + ru(drawerMovements(c)),
    c.lastTally
      ? 'LIC cash at last tally ' + ru(c.lastTally.licCollected) + ' · Recorded ' + ru(c.lastTally.recorded)
      : '',
    c.lastTally
      ? 'Last tally (' +
        when(c.lastTally.atMs) +
        ') · Expected ' +
        ru(c.lastTally.expected) +
        ' · Actual ' +
        ru(c.lastTally.actual) +
        ' · LIC variance ' +
        ru(c.lastTally.variance)
      : '',
    c.lastTally ? 'Tally adjustments (net) ' + ru(c.tallyAdjustment || 0) : '',
    (c.lastTally ? 'Current drawer ' : 'Expected ') + ru(drawerTotal(c)),
    c.denominationsUnverified ? 'Denomination counts are estimates until physically tallied.' : '',
    c.unallocatedCash ? 'Unallocated cash ' + ru(c.unallocatedCash) : '',
    ...units.map(
      (n) =>
        '₹' +
        n +
        ' × ' +
        c.balance.counts[n] +
        (actual
          ? ' / ' + actual.counts[n] + '   Δ ' + ru((actual.counts[n] - c.balance.counts[n]) * n * 100)
          : ''),
    ),
    'Misc ' + ru(c.balance.loose) + (actual ? ' / ' + ru(actual.loose) : ''),
    deficit(c.balance) ? 'Untracked stock used · verify float' : '',
    actual ? 'Actual ' + ru(sum(actual)) + ' · Variance ' + ru(sum(actual) - drawerTotal(c)) : '',
  ]
    .filter(Boolean)
    .join('\n');
}

const reportLine = (name, value) => `<div class="reportLine"><span>${name}</span><strong>${value}</strong></div>`;
function varianceMarkup(delta, caption) {
  const tone = delta === 0 ? 'ok' : delta < 0 ? 'short' : 'excess';
  const title = delta === 0 ? 'Cash tallies' : delta < 0 ? 'Short by ' + ru(-delta) : 'Excess ' + ru(delta);
  return `<div class="varianceBanner ${tone}"><span class="varianceIcon">${delta === 0 ? '✓' : '!'}</span><span><strong>${title}</strong><small>${caption}</small></span></div>`;
}
function reportMarkup(c, actual) {
  const tally = c.lastTally,
    collected = collectionTotal(c),
    count = c.transactionCount - (c.voidCount || 0) - (c.movements || 0);
  const breakdown = units
    .filter((n) => n >= 10 || c.balance.counts[n] || actual?.counts[n])
    .map(
      (n, i) => `<div class="reportNote" style="--note:${colors[units.indexOf(n)]}">
    <strong>₹${n}</strong><span>${c.balance.counts[n]}${actual ? ' / ' + actual.counts[n] : ''}</span><b>${ru(n * 100 * (actual ? actual.counts[n] : c.balance.counts[n]))}</b></div>`,
    )
    .join('');
  return `<section class="drawerReport">
    <div class="reportHero">
      <small>Amount collected</small><strong data-report-collected>${ru(collected)}</strong>
      <div class="reportHeroFoot"><span>${c.status === 'open' ? 'Open counter' : 'Closed counter'}</span><span>${when(c.createdAtMs || Date.now())}</span></div>
    </div>
    <div class="drawerAmount"><span><small>${actual ? 'Actual drawer' : 'Cash in drawer'}</small><strong data-report-drawer>${ru(actual ? sum(actual) : drawerTotal(c))}</strong></span>${actual ? '<span><small>Expected drawer</small><b>' + ru(drawerTotal(c)) + '</b></span>' : ''}</div>
    ${actual ? varianceMarkup(sum(actual) - drawerTotal(c), 'Closing variance') : ''}
    ${tally ? varianceMarkup(tally.variance, 'Last LIC tally · ' + when(tally.atMs)) : ''}
    <div class="reportSectionTitle"><b>Denominations</b><small>${c.denominationsUnverified ? 'Estimated' : actual ? 'Expected / actual' : 'Notes & coins'}</small></div>
    <div class="noteTable"><div class="noteTableHead"><span>Value</span><span>Count</span><span>Amount</span></div>
      ${breakdown}${![5, 2, 1].some((n) => c.balance.counts[n] || actual?.counts[n]) ? reportLine('Coins', ru(0)) : ''}${reportLine('Misc', ru(actual ? actual.loose : c.balance.loose))}
      ${c.unallocatedCash ? reportLine('Unallocated', ru(c.unallocatedCash)) : ''}</div>
    ${c.denominationsUnverified ? '<small>Count denominations at the next tally to verify stock.</small>' : ''}
    ${deficit(c.balance) ? '<small>Untracked stock used. Verify the note counts.</small>' : ''}
    <details class="reportDetails"><summary>Reconciliation details <span>⌄</span></summary>
      ${reportLine('Recorded collections', ru(c.collected))}
      ${tally ? reportLine('Tally difference', ru(tally.licCollected - tally.recorded)) : ''}
      ${reportLine('Customer entries', count + ' valid · ' + (c.voidCount || 0) + ' void')}
      ${reportLine('Opening cash', ru(sum(c.opening)))}
      ${reportLine('Drawer movements', ru(drawerMovements(c)))}
      ${tally ? reportLine('LIC at last tally', ru(tally.licCollected)) + reportLine('Expected at tally', ru(tally.expected)) + reportLine('Actual at tally', ru(tally.actual)) : ''}
    </details></section>`;
}
function report(actual) {
  const text = summary(session, actual);
  dialog(
    sheet,
    actual ? 'Expected / Actual' : 'Live drawer',
    reportMarkup(session, actual) +
      '<div class="reportActions"><button id="print">Print / PDF</button><button id="share" class="primary">Share summary</button></div>' +
      '<pre class="printOnly">' +
      esc(text) +
      '</pre>',
  );
  $('print').onclick = () => window.print();
  $('share').onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        $('share').textContent = 'Copied';
      }
    } catch (e) {
      if (e.name !== 'AbortError') sheet.querySelector('.bad').textContent = e.message;
    }
  };
}
$('sessionOverview').onclick = () => {
  if (session && !stale) {
    finishCount();
    report(session.actual);
  }
};
function settle() {
  const c = session,
    token = epoch;
  dialog(
    sheet,
    'Close counter',
    '<b id="balance"></b><button id="preview">Preview report</button><button id="go" class="primary">Review & close</button>',
  );
  pad.onkeydown = null;
  pad.onclose = null;
  const [actual] = grid(
    ['Expected → actual · blank = zero'],
    c.balance,
    (x) => 'Actual ' + ru(sum(x)) + ' · Variance ' + ru(sum(x) - drawerTotal(c)),
  );
  $('preview').onclick = () => {
    const text = summary(c, actual);
    dialog(
      pad,
      'Day-end report',
      reportMarkup(c, actual) +
        '<pre class="printOnly">' +
        esc(text) +
        '</pre><button id="pdf">Print / Save PDF</button>',
    );
    $('pdf').onclick = () => window.print();
  };
  $('go').onclick = () => {
    dialog(
      pad,
      'Archive counter?',
      reportMarkup(c, actual) + '<button class="primary" id="confirm">Close counter</button>',
    );
    $('confirm').onclick = async () => {
      $('confirm').disabled = true;
      try {
        await closeCounter(user, c.id, c, actual, () => epoch === token);
        if (token === epoch) {
          pad.close();
          sheet.close();
        }
      } catch (e) {
        if (token === epoch) {
          pad.close();
          sheet.querySelector('.bad').textContent = message(e);
        }
      }
    };
  };
}
$('openMenu').onclick = () => {
  if (stale) return;
  finishCount();
  const options = [
    ['Live drawer', () => report(session.actual)],
    ...(!session?.revision && !session?.transactionCount ? ['Opening'] : [])
      .concat('Drawer in', 'Drawer out', 'Exchange')
      .map((k) => [k, () => movement(k)]),
    ['Close counter', settle],
  ];
  const all = counters.map((c) => (c.id === active?.id ? active : c));
  if (active && !all.some((c) => c.id === active.id)) all.unshift(active);
  const menuRows = options
    .map(([label], i) => {
      const symbols = {
        'Live drawer': '▤',
        Opening: '＋',
        'Drawer in': '＋',
        'Drawer out': '−',
        Exchange: '⇄',
        'Close counter': '×',
      };
      const disabled = queue.length || (i && (!open() || dirty()));
      return `<button class="settingsRow ${label === 'Close counter' ? 'dangerRow' : ''}" data-action="${i}" ${disabled ? 'disabled' : ''}><span class="settingIcon">${symbols[label]}</span><span>${label}</span><span class="settingArrow">›</span></button>`;
    })
    .join('');
  dialog(
    sheet,
    'Counter settings',
    '<section class="settingsPanel"><div class="settingsTitle">Drawer & session</div>' +
      (session
        ? menuRows +
          (queue.length
            ? '<small class="settingsHint">Sync pending entries first.</small>'
            : dirty()
              ? '<small class="settingsHint">Finish or clear the current entry first.</small>'
              : '') +
          `<label class="settingsHistory">Session history<select id="picker" aria-label="Counter history" ${queue.length ? 'disabled' : ''}>${all.map((c, i) => `<option value="${i}" ${c.id === session.id ? 'selected' : ''}>${when(c.createdAtMs)} · ${c.status}</option>`).join('')}</select></label>`
        : '<small class="settingsHint">Sign in or use guest mode to start.</small>') +
      '</section>' +
      '<section class="settingsPanel"><div class="settingsTitle">Appearance</div><div class="themeOptions"><button data-theme="light">☀︎ Light</button><button data-theme="dark">☾ Dark</button></div></section>' +
      '<section class="settingsPanel"><div class="settingsTitle">Account & backup</div>' +
      (guest
        ? '<div class="accountIdentity"><strong>Guest</strong><small>History saved on this device</small></div><button id="cloud" class="settingsRow"><span class="settingIcon">↗</span><span>Google account & backup</span><span class="settingArrow">›</span></button>'
        : '<div class="accountIdentity"><strong>Google account</strong><small>' +
          esc(api.auth?.currentUser?.email || 'Signed in') +
          '</small></div>' +
          '<button id="guestMode" class="settingsRow">Use guest mode <span class="settingArrow">›</span></button>' +
          (session
            ? '<button id="backup" class="settingsRow">Copy guest history <span class="settingArrow">›</span></button>'
            : '') +
          (user
            ? '<button id="signOut" class="settingsRow dangerRow">Sign out of Google <span class="settingArrow">›</span></button>'
            : '') +
          (standalone ? '' : '<a class="settingsRow" href="../../">Dashboard</a>')) +
      '</section>',
  );
  if ($('cloud')) $('cloud').onclick = () => location.assign('?mode=google');
  if ($('guestMode')) $('guestMode').onclick = useGuest;
  if ($('signOut'))
    $('signOut').onclick = async () => {
      if (queue.length || syncing) {
        sheet.querySelector('[role=alert]').textContent = 'Sync pending entries before signing out.';
        return;
      }
      if (!confirm('Sign out of Cashier and Invincible in this browser? Unfinished drafts stay on this device.'))
        return;
      try {
        const { signOut } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js');
        await signOut(api.auth);
        useGuest();
      } catch {
        $('status').textContent = 'Sign-out failed. Please retry.';
        sheet.close();
      }
    };
  if ($('backup'))
    $('backup').onclick = async () => {
      const token = epoch,
        owner = user;
      try {
        const { archives } = await import('./guest.js?v=tally15');
        if (token !== epoch || !sheet.open) return;
        const data = archives();
        dialog(
          sheet,
          'Copy completed sessions',
          '<small>Only select your own sessions. Copies go to ' +
            esc(api.auth.currentUser?.email || 'your signed-in account') +
            '. Originals stay on this device.</small>' +
            (data.length
              ? data
                  .map(
                    ({ counter: c }, i) =>
                      '<label><input type="checkbox" value="' +
                      i +
                      '"> ' +
                      when(c.createdAtMs) +
                      ' · ' +
                      ru(collectionTotal(c)) +
                      ' · ' +
                      c.transactionCount +
                      ' entries</label>',
                  )
                  .join('') + '<button id="copy" class="primary">Copy selected</button>'
              : '<p>No closed guest sessions on this browser.</p>'),
        );
        const copy = $('copy');
        if (!copy) return;
        copy.onclick = async () => {
          const selected = Array.from(sheet.querySelectorAll('input:checked'));
          if (!selected.length) return;
          copy.disabled = true;
          try {
            for (const input of selected) await api.backupGuest(owner, data[+input.value], () => token === epoch);
            copy.textContent = 'Saved in account history';
          } catch (e) {
            copy.disabled = false;
            copy.textContent = 'Copy failed · Retry';
          }
        };
      } catch (e) {
        if (token === epoch) sheet.querySelector('.bad').textContent = message(e);
      }
    };
  if ($('picker')) $('picker').onchange = (e) => choose(all[e.target.value]);
  sheet.querySelectorAll('[data-action]').forEach((b) => (b.onclick = options[b.dataset.action][1]));
  sheet
    .querySelectorAll('[data-theme]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.theme === document.documentElement.dataset.cashierTheme)),
    );
};
