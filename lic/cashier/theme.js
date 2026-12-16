(() => {
  const key = 'invincible.cashier.theme.v1';
  let theme = 'light';
  try {
    if (localStorage.getItem(key) === 'dark') theme = 'dark';
  } catch {}
  function apply() {
    document.documentElement.dataset.cashierTheme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0c1421' : '#ffffff';
    const button = document.getElementById('toggleTheme');
    if (button) {
      button.textContent = theme === 'dark' ? '☀︎' : '☾';
      button.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
    }
    document
      .querySelectorAll('[data-theme]')
      .forEach((b) => b.setAttribute('aria-pressed', String(theme === b.dataset.theme)));
  }
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#toggleTheme,[data-theme]');
    if (!b) return;
    theme = b.dataset.theme || (theme === 'dark' ? 'light' : 'dark');
    apply();
    try {
      localStorage.setItem(key, theme);
    } catch {}
  });
  window.addEventListener('storage', (e) => {
    if (e.key === key || e.key === null) {
      theme = e.newValue === 'dark' ? 'dark' : 'light';
      apply();
    }
  });
})();
