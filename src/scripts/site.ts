import { profile } from '../data/site';

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let toastTimer: number | undefined;
export function toast(message: string) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2400);
}

/** Copy text, falling back to a hidden textarea where the async API is blocked (e.g. sandboxed previews). */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export async function copyEmail() {
  const ok = await copyText(profile.email);
  toast(ok ? 'Email copied to clipboard' : profile.email);
}

const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

function initReveal() {
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
  );
  $$('[data-reveal]').forEach((el) => io.observe(el));

  // Each Maker (and each small drawing) draws itself once, when it first comes into view.
  const draw = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('drawn'); draw.unobserve(e.target); } }),
    { threshold: 0.25 },
  );
  $$<SVGElement>('svg.maker').forEach((m) => (reduceMotion() ? m.classList.add('drawn') : draw.observe(m)));
}

function initMakerLife() {
  if (reduceMotion()) return;
  const makers = $$<SVGElement>('svg.maker[data-pose]');
  // Eyes follow a nearby cursor and the head tilts slowly after them.
  if (matchMedia('(hover: hover)').matches) {
    let frame = 0, px = 0, py = 0;
    const clamp = (n: number, m = 1) => Math.max(-m, Math.min(m, n));
    const update = () => {
      frame = 0;
      for (const m of makers) {
        const head = m.querySelector<SVGGElement>('.head');
        const r = m.getBoundingClientRect();
        if (!head || r.bottom < 0 || r.top > innerHeight) continue;
        const h = head.getBoundingClientRect();
        const dx = px - (h.left + h.width / 2), dy = py - (h.top + h.height / 2), near = Math.hypot(dx, dy) < 640;
        const side = 'flip' in m.dataset ? -1 : 1; // mirrored poses need mirrored input
        m.style.setProperty('--gx', near ? (side * clamp(dx / 160)).toFixed(2) : '0');
        m.style.setProperty('--gy', near ? clamp(dy / 160).toFixed(2) : '0');
        m.style.setProperty('--tilt', near ? `${(side * clamp(dx / 60, 6)).toFixed(1)}deg` : '0deg');
      }
    };
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  }

  // Each pose has one small action: on hover, on tap, and once by itself after it is drawn.
  const play = (el: Element, ms = 2600) => { el.classList.add('act'); setTimeout(() => el.classList.remove('act'), ms); };
  $$('.maker-wrap').forEach((w) => {
    w.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') w.classList.add('act'); });
    w.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') w.classList.remove('act'); });
    w.addEventListener('click', () => { if (!w.matches('.act')) play(w); });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!w.matches(':hover')) play(w); }, 3000); } }, { threshold: 0.6 }).observe(w);
  });

  // Toolkit: pointing at a group of skills lifts its block on the bench.
  const blocks = $$<SVGGElement>('#toolkit .block').sort((a, b) => Number(a.dataset.block) - Number(b.dataset.block));
  $$('#toolkit .shelf').forEach((s, i) => {
    const block = blocks[i % blocks.length];
    s.addEventListener('pointerenter', () => block?.classList.add('lift'));
    s.addEventListener('pointerleave', () => block?.classList.remove('lift'));
  });

  // Journey: he walks as you scroll.
  const walker = makers.find((m) => m.dataset.pose === 'walk');
  if (walker) {
    let frame = 0;
    const step = () => { frame = 0; walker.style.setProperty('--step', ((1 - Math.cos(scrollY / 70)) / 2).toFixed(3)); };
    addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(step); }, { passive: true });
  }

  // An occasional blink, only for Makers on screen.
  const blink = () => {
    makers.forEach((m) => {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      m.querySelectorAll<SVGGElement>('.eyes').forEach((eyes) => {
        eyes.classList.remove('blink'); void eyes.getBBox(); eyes.classList.add('blink');
      });
    });
    setTimeout(blink, 3500 + Math.random() * 4000);
  };
  setTimeout(blink, 3000);
}

function initNav() {
  const top = document.querySelector<HTMLElement>('.top');
  const onScroll = () => top?.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const links = new Map($$<HTMLAnchorElement>('[data-nav]').map((a) => [a.dataset.nav!, a]));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.removeAttribute('aria-current'));
    links.get(e.target.id)?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => io.observe(s));

  const sheet = document.getElementById('menuSheet') as HTMLDialogElement | null;
  document.getElementById('menuBtn')?.addEventListener('click', () => sheet?.showModal());
  sheet?.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', () => sheet.close()));
}

function initTimeline() {
  const line = document.getElementById('timeline');
  const fill = line?.querySelector<HTMLElement>('.fill');
  if (!line || !fill) return;
  if (reduceMotion()) { fill.style.setProperty('--p', '1'); return; }
  let frame = 0;
  const update = () => {
    frame = 0;
    const r = line.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    fill.style.setProperty('--p', p.toFixed(3));
  };
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  update();
}

function initWork() {
  $$<HTMLButtonElement>('#work .row-btn').forEach((b) =>
    b.addEventListener('click', () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'))));
  const rows = $$<HTMLLIElement>('#work .row');
  $$<HTMLButtonElement>('#work [data-filter]').forEach((b, _, all) => b.addEventListener('click', () => {
    all.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.filter;
    rows.forEach((r) => (r.hidden = f !== 'all' && r.dataset.kind !== f));
  }));
}

function initGallery() {
  const cards = $$<HTMLLIElement>('#recognition .card');
  $$<HTMLButtonElement>('#recognition [data-gfilter]').forEach((b, _, all) => b.addEventListener('click', () => {
    all.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.gfilter;
    cards.forEach((c) => { c.hidden = f !== 'all' && c.dataset.kind !== f; if (!c.hidden) c.classList.add('in'); });
  }));

  const lb = document.getElementById('lightbox') as HTMLDialogElement | null;
  const img = document.getElementById('lbImg') as HTMLImageElement | null;
  const cap = document.getElementById('lbCap');
  const count = document.getElementById('lbCount');
  if (!lb || !img || !cap || !count) return;
  let list: HTMLButtonElement[] = [], i = 0;
  const show = (n: number) => {
    i = (n + list.length) % list.length;
    const b = list[i];
    img.src = b.dataset.full!; img.alt = b.dataset.caption!;
    cap.textContent = b.dataset.caption!;
    count.textContent = `${i + 1} / ${list.length}`;
    // warm the next image so stepping through feels instant
    const nb = list[(i + 1) % list.length]; if (nb) new Image().src = nb.dataset.full!;
  };
  $$<HTMLButtonElement>('#recognition [data-open]').forEach((b) => b.addEventListener('click', () => {
    list = $$<HTMLButtonElement>('#recognition .card:not([hidden]) [data-open]');
    lb.showModal(); show(list.indexOf(b));
  }));
  lb.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const act = t.closest<HTMLElement>('[data-lb]')?.dataset.lb;
    if (act === 'close') lb.close(); else if (act === 'prev') show(i - 1); else if (act === 'next') show(i + 1);
    else if (t === lb || t.tagName === 'FIGURE') lb.close();
  });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  let x0 = 0;
  img.addEventListener('pointerdown', (e) => (x0 = e.clientX));
  img.addEventListener('pointerup', (e) => { const dx = e.clientX - x0; if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1); });
}

function initContact() {
  const art = document.querySelector<HTMLElement>('#contact .art');
  if (!art) return;
  // On touch screens the envelope opens by itself once it is in view.
  if (!matchMedia('(hover: hover)').matches) {
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { setTimeout(() => art.classList.add('open'), 1800); o.disconnect(); } }, { threshold: 0.6 }).observe(art);
  }
}

export function initSite() {
  initReveal();
  initMakerLife();
  initNav();
  initTimeline();
  initWork();
  initGallery();
  initContact();
  $$('[data-copy-email]').forEach((b) => b.addEventListener('click', () => copyEmail()));
}
