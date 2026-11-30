type GrabMode = 'badge' | 'clip';

const GRAB: GrabMode = 'badge' as GrabMode;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const STRAP_END = -0.249;
const LIM_X = 0.42;
const LIM_DOWN = 0.5;
const LIM_UP = 0.06;

const PEND_LEN = 1.1;
const PEND_W2 = 45;
const PEND_C = 1.4;
const MAX_ANGLE = 0.6;
const SWAY = 0.016;
const DT = 1 / 240;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

class Gafete {
  el: HTMLElement;
  item: HTMLElement;
  hanger: HTMLElement;
  strap: HTMLElement;

  W = 1;
  scale = 1;
  s0 = 1.2;

  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  a = 0;
  w = 0;
  t = Math.random() * 10;
  acc = 0;

  active = false;
  awake = false;
  dragging = false;
  tx = 0;
  ty = 0;
  private gx = 0;
  private gy = 0;
  private px = 0;
  private py = 0;

  constructor(el: HTMLElement) {
    this.el = el;
    this.item = (el.closest('.carrusel-item') as HTMLElement) ?? el;
    this.hanger = el.querySelector('.hanger') as HTMLElement;
    this.strap = el.querySelector('.strap') as HTMLElement;

    this.hanger.addEventListener('pointerdown', this.onDown);
    this.hanger.addEventListener('pointermove', this.onMove);
    this.hanger.addEventListener('pointerup', this.onUp);
    this.hanger.addEventListener('pointercancel', this.onUp);
    this.hanger.addEventListener('lostpointercapture', this.onUp);
  }

  setActive(v: boolean) {
    if (v === this.active) return;
    this.active = v;
    this.el.dataset.active = String(v);

    if (v) {
      this.measure();
      if (!REDUCED) {
        this.vy += 1.1;
        this.w += (Math.random() < 0.5 ? -1 : 1) * 1.6;
      }
    } else {
      this.endDrag();
    }
    this.wake();
  }

  measure() {
    if (!this.el.isConnected) return;
    const r = this.el.getBoundingClientRect();
    this.W = this.el.offsetWidth || 1;
    this.scale = r.width / this.W || 1;

    const bg = this.el.closest('#page-bg') as HTMLElement | null;
    const top = bg ? bg.getBoundingClientRect().top : 0;
    const strapEndY = r.top + STRAP_END * this.W * this.scale;
    const lenPx = (strapEndY - top + 24) / this.scale;
    this.s0 = Math.max(0.6, lenPx / this.W);
    this.strap.style.setProperty('--strap-len', `${this.s0 * this.W}px`);
  }

  private soft(v: number, up: number, down: number) {
    return v >= 0 ? down * Math.tanh(v / down) : -up * Math.tanh(-v / up);
  }

  onDown = (e: PointerEvent) => {
    if (!this.active || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const target = e.target as Element | null;
    if (!target || target.closest('a')) return;
    if (GRAB === 'clip' && !target.closest('.clip')) return;

    e.stopPropagation();
    e.preventDefault();
    this.measure();
    this.hanger.setPointerCapture(e.pointerId);

    this.dragging = true;
    this.px = e.clientX;
    this.py = e.clientY;
    this.gx = this.x;
    this.gy = this.y;
    this.tx = this.x;
    this.ty = this.y;
    this.el.classList.add('is-grabbing');
    this.wake();
  };

  onMove = (e: PointerEvent) => {
    if (!this.dragging) return;
    e.stopPropagation();
    const unit = this.W * this.scale || 1;
    const rx = this.gx + (e.clientX - this.px) / unit;
    const ry = this.gy + (e.clientY - this.py) / unit;
    this.tx = this.soft(rx, LIM_X, LIM_X);
    this.ty = this.soft(ry, LIM_UP, LIM_DOWN);
  };

  onUp = () => this.endDrag();

  private endDrag() {
    if (!this.dragging) return;
    this.dragging = false;
    this.tx = 0;
    this.ty = 0;
    this.el.classList.remove('is-grabbing');
    this.wake();
  }

  private step(dt: number) {
    const k = this.dragging ? 900 : 90;
    const zeta = this.dragging ? 0.85 : 0.2;
    const c = 2 * zeta * Math.sqrt(k);

    const ax = k * (this.tx - this.x) - c * this.vx;
    const ay = k * (this.ty - this.y) - c * this.vy;
    this.vx += ax * dt;
    this.vy += ay * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    const alpha = ax / PEND_LEN - PEND_W2 * this.a - PEND_C * this.w;
    this.w += alpha * dt;
    this.a += this.w * dt;
    if (Math.abs(this.a) > MAX_ANGLE) {
      this.a = Math.sign(this.a) * MAX_ANGLE;
      this.w *= -0.3;
    }
  }

  update(dt: number) {
    if (!this.el.isConnected) {
      this.awake = false;
      return;
    }

    this.acc += dt;
    this.t += dt;
    while (this.acc >= DT) {
      this.step(DT);
      this.acc -= DT;
    }

    const settled =
      !this.dragging &&
      Math.abs(this.x) < 0.0005 &&
      Math.abs(this.y) < 0.0005 &&
      Math.abs(this.vx) < 0.005 &&
      Math.abs(this.vy) < 0.005 &&
      Math.abs(this.a) < 0.0005 &&
      Math.abs(this.w) < 0.01;

    if (settled && (!this.active || REDUCED)) {
      this.x = this.y = this.vx = this.vy = this.a = this.w = 0;
      this.hanger.style.transform = '';
      this.strap.style.transform = '';
      this.awake = false;
      return;
    }
    this.render();
  }

  private render() {
    const { W, x, y, s0 } = this;
    const idle =
      this.active && !this.dragging && !REDUCED
        ? SWAY * Math.sin(this.t * 1.3) + SWAY * 0.5 * Math.sin(this.t * 2.1 + 1)
        : 0;
    const deg = ((this.a + idle) * 180) / Math.PI;

    this.hanger.style.transform = `translate3d(${x * W}px, ${y * W}px, 0) rotate(${deg}deg)`;

    const ly = s0 + y;
    const len = Math.hypot(x, ly);
    const sy = len / s0;
    const sx = clamp(1 / Math.sqrt(sy), 0.75, 1.1);
    const th = -Math.atan2(x, ly);
    this.strap.style.transform = `rotate(${th}rad) scale(${sx}, ${sy})`;
  }

  wake() {
    this.awake = true;
    startLoop();
  }
}

const all: Gafete[] = [];
let raf = 0;
let last = 0;

function frame(now: number) {
  if (!last) last = now;
  const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
  last = now;

  let any = false;
  for (let i = all.length - 1; i >= 0; i--) {
    const g = all[i];
    if (!g.el.isConnected) {
      all.splice(i, 1);
      continue;
    }
    if (!g.awake) continue;
    g.update(dt);
    any ||= g.awake;
  }
  raf = any ? requestAnimationFrame(frame) : (last = 0);
}

function startLoop() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

function pickActive() {
  if (document.hidden || !all.length) return;
  const container = document.getElementById('carrusel-container');
  if (!container) return;
  const cr = container.getBoundingClientRect();
  const cx = cr.left + cr.width / 2;

  let best: Gafete | null = null;
  let bestD = Infinity;
  for (const g of all) {
    if (!g.el.isConnected) continue;
    const r = g.item.getBoundingClientRect();
    const d = Math.abs(r.left + r.width / 2 - cx);
    if (d < bestD) {
      bestD = d;
      best = g;
    }
  }
  for (const g of all) g.setActive(g === best);
}

let listenersBound = false;

function init() {
  document.querySelectorAll<HTMLElement>('[data-gafete]:not([data-ready])').forEach((el) => {
    el.dataset.ready = '';
    all.push(new Gafete(el));
  });

  if (!listenersBound) {
    listenersBound = true;
    setInterval(pickActive, 100);
    window.addEventListener('resize', () => {
      for (const g of all) {
        if (g.el.isConnected) g.measure();
      }
    });
  }
  pickActive();
}

init();
document.addEventListener('astro:page-load', init);