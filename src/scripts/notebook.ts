/**
 * Motor de la libreta.
 *
 * Modelo: la libreta tiene "caras" numeradas 0..N (0 = tapa). Un "spread" s
 * muestra la cara izquierda 2s-1 y la derecha 2s (spread 0 = libreta cerrada,
 * solo la tapa). En pantallas angostas ("single") se muestra una cara a la vez.
 *
 * Girar una hoja = animar una hoja 3D cuyo frente es una cara y cuyo reverso
 * es otra. Debajo ya está la cara nueva, así que al terminar solo se quita la hoja.
 */

type Mode = 'double' | 'single';
type Side = 'l' | 'r';

const DUR = 950;
const STAGGER = 85;
const EASE = 'cubic-bezier(0.5, 0.06, 0.25, 1)';
const SINGLE_BELOW = 760; // px de ancho del escenario

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function mount(root: HTMLElement): () => void {
  root.dataset.nbReady = '1';

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const stage = q('.nb__stage');
  const book = q('[data-book]');
  const slotL = q('[data-slot="left"]');
  const slotR = q('[data-slot="right"]');
  const leafProto = q('[data-leaf]');
  const castL = q('[data-cast="left"]');
  const castR = q('[data-cast="right"]');
  const counter = q('[data-counter]');
  const live = q('[data-live]');
  const prevBtn = q<HTMLButtonElement>('[data-action="prev"]');
  const nextBtn = q<HTMLButtonElement>('[data-action="next"]');
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-tab]')];

  const templates = new Map<number, HTMLTemplateElement>();
  root.querySelectorAll<HTMLTemplateElement>('template[data-face]').forEach((t) => templates.set(Number(t.dataset.face), t));

  const SPREADS = Number(root.dataset.spreads);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const timers = new Set<number>();

  let mode: Mode = 'double';
  let face = 0; // cara "ancla": en double siempre es la izquierda del spread (o 0)
  let busy = false;
  let queued: number | null = null;
  let touched = false;
  let lastAnnounce = '';
  let cancelFlip: (() => void) | null = null;

  /* ---- Geometría -------------------------------------------------------- */

  const spreadOf = (f: number) => Math.ceil(f / 2);
  const leftOf = (s: number) => (s > 0 ? 2 * s - 1 : null);
  const rightOf = (s: number) => 2 * s;
  const posOf = (f: number) => (mode === 'double' ? spreadOf(f) : f);
  const faceOf = (p: number) => (mode === 'double' ? (p > 0 ? 2 * p - 1 : 0) : p);
  const maxPos = () => (mode === 'double' ? SPREADS : 2 * SPREADS);

  const sectionAt = (s: number) => tabs.find((t) => Number(t.dataset.spread) <= s && s <= Number(t.dataset.end));

  /* ---- Pintar caras ------------------------------------------------------ */

  function fill(paper: HTMLElement, n: number | null, side: Side) {
    paper.classList.toggle('is-l', side === 'l');
    paper.classList.toggle('is-r', side === 'r');
    const inner = paper.querySelector<HTMLElement>('.nb__in')!;
    const tpl = n === null ? undefined : templates.get(n);
    if (!tpl) {
      inner.replaceChildren();
      paper.dataset.empty = 'true';
      delete paper.dataset.face;
      return;
    }
    inner.replaceChildren(tpl.content.cloneNode(true));
    paper.dataset.empty = 'false';
    paper.dataset.face = String(n);
  }

  function render() {
    if (mode === 'double') {
      const s = spreadOf(face);
      face = s > 0 ? 2 * s - 1 : 0;
      fill(slotL, leftOf(s), 'l');
      fill(slotR, rightOf(s), 'r');
    } else {
      fill(slotL, null, 'l');
      fill(slotR, face, 'r');
    }
    syncUI();
  }

  /* ---- UI sincronizada ---------------------------------------------------- */

  function syncUI(announce = true) {
    const s = spreadOf(face);
    const sec = sectionAt(s);
    root.dataset.open = String(face > 0);
    root.dataset.section = sec?.dataset.section ?? '';
    book.style.setProperty('--turned', String(mode === 'double' ? s : 0));
    book.style.setProperty('--left', String(Math.max(SPREADS - s, 0)));

    tabs.forEach((tab) => {
      const turned = mode === 'double' && Number(tab.dataset.spread) <= s && face > 0;
      tab.dataset.side = turned ? 'l' : 'r';
      tab.dataset.current = String(tab === sec);
      if (tab === sec) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });

    const p = posOf(face);
    prevBtn.disabled = p <= 0;
    nextBtn.disabled = p >= maxPos();

    let label: string;
    if (face === 0) label = 'Portada';
    else if (mode === 'double') label = `Páginas ${2 * s - 1}–${2 * s} de ${2 * SPREADS}`;
    else label = `Página ${face} de ${2 * SPREADS}`;
    counter.textContent = label;

    if (announce) {
      const text = sec ? `${sec.getAttribute('aria-label')?.split(',')[0]}. ${label}` : label;
      if (text !== lastAnnounce) {
        lastAnnounce = text;
        live.textContent = text;
      }
    }

    const hash = sec?.dataset.section ? `#${sec.dataset.section}` : '';
    if (location.hash !== hash) {
      history.replaceState(history.state, '', location.pathname + location.search + hash);
    }
  }

  /* ---- Hoja que gira ------------------------------------------------------ */

  function makeLeaf(): HTMLElement {
    const leaf = leafProto.cloneNode(true) as HTMLElement;
    leaf.hidden = false;
    leaf.removeAttribute('data-leaf');
    book.insertBefore(leaf, leafProto);
    return leaf;
  }

  const faceEl = (leaf: HTMLElement, which: 'front' | 'back') => leaf.querySelector<HTMLElement>(`.nb__face--${which}`)!;
  const shadeEl = (leaf: HTMLElement, which: 'front' | 'back') => leaf.querySelector<HTMLElement>(`[data-shade="${which}"]`)!;

  function leafKeyframes(dir: 1 | -1, i: number): Keyframe[] {
    const a = 20 - i;
    const b = 20 + i;
    const from = dir > 0 ? 'rotateY(0deg)' : 'rotateY(-180deg)';
    const to = dir > 0 ? 'rotateY(-180deg)' : 'rotateY(0deg)';
    return [
      { offset: 0, transform: from, zIndex: a },
      { offset: 0.5, zIndex: a },
      { offset: 0.52, zIndex: b },
      { offset: 1, transform: to, zIndex: b },
    ];
  }

  function run(dir: 1 | -1, cur: number, tgt: number) {
    busy = true;
    const dbl = mode === 'double';
    const ghosts = dbl ? clamp(Math.abs(tgt - cur) - 1, 0, 3) : 0;
    const leaves = Array.from({ length: ghosts + 1 }, makeLeaf);
    const main = leaves[leaves.length - 1];
    const anims: Animation[] = [];
    const tFace = faceOf(tgt);
    root.dataset.open = String(tFace > 0);

    if (dbl) {
      if (dir > 0) {
        fill(slotR, rightOf(tgt), 'r');
        leaves.forEach((lf) => {
          fill(faceEl(lf, 'front'), rightOf(cur), 'r');
          fill(faceEl(lf, 'back'), lf === main ? leftOf(tgt) : null, 'l');
        });
      } else {
        fill(slotL, leftOf(tgt), 'l');
        leaves.forEach((lf) => {
          fill(faceEl(lf, 'front'), lf === main ? rightOf(tgt) : null, 'r');
          fill(faceEl(lf, 'back'), leftOf(cur), 'l');
        });
      }
    } else if (dir > 0) {
      fill(slotR, tgt, 'r');
      fill(faceEl(main, 'front'), cur, 'r');
      fill(faceEl(main, 'back'), null, 'r');
    } else {
      fill(faceEl(main, 'front'), tgt, 'r');
      fill(faceEl(main, 'back'), null, 'r');
    }

    const total = DUR + ghosts * STAGGER;

    leaves.forEach((lf, i) => {
      const timing: KeyframeAnimationOptions = { duration: DUR, delay: i * STAGGER, easing: EASE, fill: 'both' };
      anims.push(lf.animate(leafKeyframes(dir, i), timing));
      if (!dbl) {
        // En una sola página la hoja sale/entra por la izquierda: se desvanece.
        const fade: Keyframe[] =
          dir > 0
            ? [{ opacity: 1 }, { opacity: 1, offset: 0.65 }, { opacity: 0 }]
            : [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1 }];
        anims.push(lf.animate(fade, timing));
      }

      const front = shadeEl(lf, 'front');
      const back = shadeEl(lf, 'back');
      const on = 0.6;
      const [fa, ba] =
        dir > 0
          ? [[{ opacity: 0 }, { opacity: on, offset: 0.5 }, { opacity: on }], [{ opacity: on }, { opacity: on, offset: 0.5 }, { opacity: 0 }]]
          : [[{ opacity: on }, { opacity: on, offset: 0.5 }, { opacity: 0 }], [{ opacity: 0 }, { opacity: on, offset: 0.5 }, { opacity: on }]];
      anims.push(front.animate(fa, timing), back.animate(ba, timing));
    });

    const mainTiming: KeyframeAnimationOptions = { duration: DUR, delay: ghosts * STAGGER, easing: EASE, fill: 'both' };
    if (dir > 0) {
      anims.push(castR.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0 }], mainTiming));
      if (dbl) anims.push(castL.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 0.5, offset: 0.85 }, { opacity: 0 }], mainTiming));
    } else if (dbl) {
      anims.push(castL.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0 }], mainTiming));
      anims.push(castR.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 0.5, offset: 0.85 }, { opacity: 0 }], mainTiming));
    } else {
      anims.push(castR.animate([{ opacity: 0 }, { opacity: 0.4, offset: 0.7 }, { opacity: 0 }], mainTiming));
    }

    // La pestaña de la sección destino se mueve junto con la hoja.
    const preview = faceOf(tgt);
    const savedFace = face;
    face = preview;
    syncUI(false);
    face = savedFace;

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      cancelFlip = null;
      face = preview;
      render();
      anims.forEach((a) => a.cancel());
      leaves.forEach((lf) => lf.remove());
      busy = false;
      if (queued !== null) {
        const next = queued;
        queued = null;
        goTo(next);
      }
    };
    cancelFlip = finish;
    const t = window.setTimeout(finish, total + 60);
    timers.add(t);
    Promise.all(anims.map((a) => a.finished.catch(() => null))).then(() => {
      clearTimeout(t);
      timers.delete(t);
      finish();
    });
  }

  function goTo(p: number) {
    touched = true;
    p = clamp(p, 0, maxPos());
    if (busy) {
      queued = p;
      return;
    }
    const cur = posOf(face);
    if (p === cur) return;
    if (reduce.matches || document.hidden) {
      face = faceOf(p);
      render();
      return;
    }
    run(p > cur ? 1 : -1, cur, p);
  }

  /** `content`: en una sola página, salta a la página de contenido y no a la hoja de color. */
  const goSection = (id: string, content = false) => {
    const tab = tabs.find((t) => t.dataset.section === id);
    if (!tab) return;
    const s = Number(tab.dataset.spread);
    goTo(mode === 'double' ? s : 2 * s - (content ? 0 : 1));
  };

  /* ---- Eventos -------------------------------------------------------------- */

  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-go-section],[data-action]');
    if (!el || !root.contains(el)) return;
    if (el.dataset.goSection) return goSection(el.dataset.goSection, el.dataset.goPage === 'content');
    const action = el.dataset.action;
    if (action === 'open') goTo(1);
    else if (action === 'prev') goTo(posOf(face) - 1);
    else if (action === 'next') goTo(posOf(face) + 1);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') goTo(posOf(face) + 1);
    else if (e.key === 'ArrowLeft') goTo(posOf(face) - 1);
    else return;
    e.preventDefault();
  };

  let sx = 0;
  let sy = 0;
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    sx = e.clientX;
    sy = e.clientY;
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || !sx) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    sx = 0;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) goTo(posOf(face) + (dx < 0 ? 1 : -1));
  };

  const onHash = () => {
    const id = location.hash.slice(1);
    if (id) goSection(id);
  };

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);
  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointerup', onUp);
  window.addEventListener('hashchange', onHash);

  /* ---- Modo (una o dos páginas) ------------------------------------------- */

  const applyMode = () => {
    const next: Mode = stage.clientWidth < SINGLE_BELOW ? 'single' : 'double';
    if (next === mode && root.dataset.mode === next) return;
    cancelFlip?.();
    mode = next;
    root.dataset.mode = next;
    render();
  };

  const ro = new ResizeObserver(applyMode);
  ro.observe(stage);

  /* ---- Arranque ------------------------------------------------------------- */

  applyMode();
  if (!root.dataset.mode) root.dataset.mode = mode;

  const initial = location.hash.slice(1);
  const initialTab = initial ? tabs.find((t) => t.dataset.section === initial) : undefined;
  if (initialTab) {
    const s = Number(initialTab.dataset.spread);
    face = 2 * s - 1;
  }
  render();

  requestAnimationFrame(() => requestAnimationFrame(() => (root.dataset.ready = 'true')));

  if (root.dataset.autoopen === 'true' && face === 0 && !reduce.matches) {
    const t = window.setTimeout(() => {
      timers.delete(t);
      if (!touched) goTo(posOf(1));
    }, 1100);
    timers.add(t);
  }

  return () => {
    ro.disconnect();
    cancelFlip?.();
    timers.forEach(clearTimeout);
    timers.clear();
    window.removeEventListener('hashchange', onHash);
    delete root.dataset.nbReady;
  };
}

/* ---- Ciclo de vida con ClientRouter (View Transitions) ----------------------- */

let cleanups: Array<() => void> = [];

function boot() {
  document.querySelectorAll<HTMLElement>('[data-notebook]').forEach((root) => {
    if (root.dataset.nbReady) return;
    cleanups.push(mount(root));
  });
}

function teardown() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

document.addEventListener('astro:page-load', boot);
document.addEventListener('astro:before-swap', teardown);
if (document.readyState !== 'loading') boot();
else document.addEventListener('DOMContentLoaded', boot, { once: true });
