// Shared install / update UI. No storage or Firebase data is cleared.
const controls = document.querySelector('[data-pwa-controls]');
if (controls) {
  const install = controls.querySelector('[data-install-app]');
  const update = controls.querySelector('[data-update-app]');
  const notice = controls.querySelector('[data-pwa-notice]');
  const app = controls.dataset.pwaControls;
  const scope = '/invincible/' + app + '/';
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let promptEvent,
    registration,
    replacing = false,
    checkTime = 0;
  function say(message) {
    notice.textContent = message;
    notice.hidden = !message;
  }
  document.addEventListener('pointerdown', (event) => {
    if (!controls.contains(event.target)) say('');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') say('');
  });
  function reflectInstall() {
    install.hidden = installed();
  }
  reflectInstall();
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    promptEvent = event;
    reflectInstall();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    install.hidden = true;
    say('App installed.');
  });
  install.addEventListener('click', async () => {
    try {
      if (promptEvent) {
        const event = promptEvent;
        promptEvent = null;
        await event.prompt();
        const choice = await event.userChoice;
        if (choice.outcome === 'accepted') say('Installing the app…');
      } else {
        say(
          'In Chrome, open ⋮ and choose Install app or Add to Home screen. On iPhone, use Safari → Share → Add to Home Screen.',
        );
      }
    } catch {
      say('Use your browser menu to install this app.');
    }
  });
  if ('serviceWorker' in navigator) {
    const showUpdate = () => {
      update.hidden = !registration?.waiting;
    };
    const watch = (worker) => {
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed') setTimeout(showUpdate, 0);
        if (worker.state === 'activated' && !replacing) showUpdate();
      });
    };
    async function check(force = false) {
      if (!registration || !navigator.onLine || (!force && Date.now() - checkTime < 30000)) return;
      checkTime = Date.now();
      try {
        await registration.update();
        showUpdate();
      } catch {
        /* Offline or a deployment in progress. Retry next time. */
      }
    }
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (replacing) location.reload();
      else if (registration?.active) showUpdate();
    });
    update.addEventListener('click', async () => {
      if (typeof window.cashierCanUpdate === 'function' && !window.cashierCanUpdate()) {
        say('Finish the pending save before updating.');
        return;
      }
      if (!registration?.waiting) {
        await check(true);
        if (!registration?.waiting) return;
      }
      replacing = true;
      update.disabled = true;
      update.textContent = 'Updating…';
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      // A prompt may be accepted in a background tab; recover if activation fails.
      setTimeout(() => {
        if (replacing) {
          replacing = false;
          update.disabled = false;
          update.textContent = 'Update app';
          showUpdate();
          say('If the update is delayed, close and reopen the app.');
        }
      }, 15000);
    });
    navigator.serviceWorker
      .register(scope + 'service-worker.js', { scope, updateViaCache: 'none' })
      .then((reg) => {
        registration = reg;
        showUpdate();
        watch(reg.installing);
        reg.addEventListener('updatefound', () => watch(reg.installing));
        check(true);
        window.addEventListener('online', () => check(true));
        window.addEventListener('focus', () => check());
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) check();
        });
        setInterval(() => {
          if (!document.hidden) check();
        }, 300000);
      })
      .catch(() =>
        say('Installation is available from the browser menu; offline setup may need another online visit.'),
      );
  }
}
