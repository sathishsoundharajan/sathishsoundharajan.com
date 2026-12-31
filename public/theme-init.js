(() => {
  const storageKey = 'theme';
  let theme = null;
  try {
    theme = window.localStorage.getItem(storageKey);
  } catch {
    theme = null;
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = theme === 'dark' || theme === 'light' ? theme : prefersDark ? 'dark' : 'light';
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;
})();
