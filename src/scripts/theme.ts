export type Theme = 'light' | 'dark';

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const systemDark = matchMedia('(prefers-color-scheme: dark)');

export const getTheme = (): Theme => {
  const explicit = root.dataset.theme;
  if (explicit === 'dark' || explicit === 'light') return explicit;
  return systemDark.matches ? 'dark' : 'light';
};

export function setTheme(theme: Theme) {
  const apply = () => {
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('theme', theme);
    } catch {}
  };

  root.setAttribute('data-theme-switching', '');
  const done = () => root.removeAttribute('data-theme-switching');

  const navigating = root.hasAttribute('data-astro-transition');

  if (!reducedMotion.matches && !navigating && 'startViewTransition' in document) {
    (document as any)
      .startViewTransition(apply)
      .finished.catch(() => {})
      .finally(done);
  } else {
    apply();
    void root.offsetHeight;
    requestAnimationFrame(done);
  }
}

export const toggleTheme = () => setTheme(getTheme() === 'dark' ? 'light' : 'dark');

export function onThemeChange(listener: (theme: Theme) => void, signal?: AbortSignal) {
  listener(getTheme());
  const observer = new MutationObserver(() => listener(getTheme()));
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const stop = () => observer.disconnect();
  signal?.addEventListener('abort', stop, { once: true });
  return stop;
}

const syncButtons = () => {
  const dark = getTheme() === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(dark));
  });
};

if (!(window as any).__themeToggleBound) {
  (window as any).__themeToggleBound = true;

  document.addEventListener('click', (event) => {
    const button = (event.target as Element | null)?.closest('[data-theme-toggle]');
    if (!button) return;
    toggleTheme();
  });

  onThemeChange(syncButtons);
  document.addEventListener('astro:after-swap', syncButtons);
}