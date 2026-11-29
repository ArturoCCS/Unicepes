type Cleanup = void | (() => void);
type Init = (signal: AbortSignal) => Cleanup;
type Options = { defer?: boolean };

export function onPage(init: Init, { defer = false }: Options = {}): void {
  let controller: AbortController | null = null;
  let cleanup: Cleanup;
  let ranFor: HTMLElement | null = null;

  const teardown = () => {
    controller?.abort();
    controller = null;
    cleanup?.();
    cleanup = undefined;
    ranFor = null;
  };

  const run = () => {
    if (ranFor === document.body) return;
    teardown();
    ranFor = document.body;
    controller = new AbortController();
    cleanup = init(controller.signal);
  };

  const navigating = () => document.documentElement.hasAttribute('data-astro-transition');

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else if (!(defer && navigating())) {
    run();
  }
  document.addEventListener(defer ? 'astro:page-load' : 'astro:after-swap', run);
  document.addEventListener('astro:before-swap', teardown);
}