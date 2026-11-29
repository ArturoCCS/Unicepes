import { onPage } from '../lifecycle';

onPage(
  () => {
    const root = document.getElementById('gal');
    if (!root) return;

    let destroy: (() => void) | undefined;
    let cancelled = false;

    import('./main')
      .then(({ createGallery }) => {
        if (cancelled) return;
        destroy = createGallery(root).destroy;
      })
      .catch(() => {
        const b = root.querySelector<HTMLButtonElement>('#gob');
        if (b) b.textContent = 'Tu dispositivo no puede mostrar la sala 3D';
      });

    return () => {
      cancelled = true;
      destroy?.();
    };
  },
  { defer: true },
);