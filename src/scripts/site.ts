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

export async function copyEmail(btn?: HTMLElement | null) {
  const ok = await copyText(profile.email);
  toast(ok ? 'Email copied to clipboard' : profile.email);
  if (ok && btn) {
    btn.classList.add('copied');
    setTimeout(() => btn.classList.remove('copied'), 1800);
  }
}

export function toggleTheme(origin?: HTMLElement | null) {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* storage unavailable */ }
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduceMotion()) return apply();
  const r = origin?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth / 2;
  const y = r ? r.top + r.height / 2 : 0;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  doc.startViewTransition(apply).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
}

/** Smooth-scroll to an in-page anchor without relying on the URL (works inside iframes/previews). */
export function scrollToId(id: string) {
  const el = id === 'top' ? document.body : document.getElementById(id);
  if (!el) return;
  const y = id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY - 76;
  scrollTo({ top: y, behavior: reduceMotion() ? 'auto' : 'smooth' });
  if (id !== 'top') {
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

function countUp(el: HTMLElement) {
  const raw = el.dataset.count ?? '';
  const m = raw.match(/^(\d+)(.*)$/);
  if (!m || reduceMotion()) return;
  const target = Number(m[1]);
  const tail = m[2];
  const t0 = performance.now();
  const dur = 1400;
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.round(target * e) + tail;
    if (p < 1) requestAnimationFrame(step);
  };
  el.textContent = '0' + tail;
  requestAnimationFrame(step);
}

export function initSite() {
  // Reveal on scroll + count-ups
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    }),
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  // In-page links: handle explicitly so they work in any embed
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href')!.slice(1);
    if (!id) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('nav-jump'));
    scrollToId(id);
  });

  // Shared buttons
  document.querySelectorAll<HTMLElement>('[data-copy-email]').forEach((b) => b.addEventListener('click', () => copyEmail(b)));
  document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => toggleTheme(b)));

  // Scroll progress
  const bar = document.getElementById('progress');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    document.documentElement.classList.toggle('scrolled', scrollY > 24);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Active nav link
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav]')];
  const spy = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('active', l.dataset.nav === e.target.id));
    }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  document.querySelectorAll('main > section[id]').forEach((s) => spy.observe(s));
}
