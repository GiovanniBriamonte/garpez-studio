'use client';

/*
 * Inner pages load like a game as they scroll into view. Four effects, nothing else:
 *   data-load="decode"    text resolves from blue pixel glyphs, line by line (the home "about" effect)
 *   data-load="lines"     a paragraph prints line by line, each line left to right in a few steps
 *   data-load="tiles"     a block fills in tile by tile, top to bottom, like a texture loading
 *   data-load="list"      children light up one after the other (pills, short lists)
 *   data-load="children"  every child loads as tiles (grids)
 * Steps belong to masks, tiles and glyphs, never to an element's position: a stepped slide
 * reads as dropped frames.
 *
 * html.ld hides what has not loaded yet (styles/load.css). The inline script in app/layout.tsx
 * sets it before the first paint; this component adds ld-on, and if it never runs the script
 * drops ld after 2.5 s so nothing stays hidden (then this component leaves the page as it is).
 */
import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';

type Kind = 'decode' | 'lines' | 'tiles' | 'list';
type Later = (ms: number, fn: () => void) => void;
type Effect = (el: HTMLElement, later: Later, done: () => void) => () => void;

const KINDS = new Set<string>(['decode', 'lines', 'tiles', 'list']);
const GLYPHS = '#%&@*+=<>/?$01';
/* pieces that enter together start this far apart, at most MAX_GAP steps */
const GAP = 90;
const MAX_GAP = 5;
const VOID = 'img, video, canvas, iframe, picture, svg';

function units(main: HTMLElement) {
  const out = new Map<HTMLElement, Kind>();
  main.querySelectorAll<HTMLElement>('[data-load]').forEach((el) => {
    const kind = el.dataset.load ?? '';
    if (kind === 'children') for (const child of el.children) out.set(child as HTMLElement, 'tiles');
    else if (KINDS.has(kind)) out.set(el, kind as Kind);
  });
  return out;
}

/* the colour behind an element, for the tiles that cover it */
function paper(el: HTMLElement) {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor;
    if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) return c;
  }
  return '#fff';
}

/* ── decode: same timing as the home "about" text, lines found from the layout ── */
const decode: Effect = (el, _later, done) => {
  type Item = { node: HTMLElement; at: number; media: boolean; vis: string; done: boolean };
  const items: Item[] = [];
  const restores: (() => void)[] = [];
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? '';
        if (!text.trim()) continue;
        const frag = document.createDocumentFragment();
        const spans = [...text].map((char) => {
          const span = document.createElement('span');
          span.className = 'ld-c is-wait';
          span.textContent = char;
          frag.append(span);
          items.push({ node: span, at: 0, media: false, vis: '', done: false });
          return span;
        });
        child.parentNode?.replaceChild(frag, child);
        restores.push(() => {
          if (spans[0]?.isConnected) {
            spans[0].before(child);
            spans.forEach((s) => s.remove());
          }
        });
      } else if (child instanceof Element) {
        if (child.matches(VOID)) {
          const media = child as HTMLElement;
          const vis = media.style.visibility;
          media.style.visibility = 'hidden';
          items.push({ node: media, at: 0, media: true, vis, done: false });
          restores.push(() => { media.style.visibility = vis; });
        } else walk(child);
      }
    }
  };
  walk(el);

  /* group into visual lines, then time each line left to right */
  const lines: Item[][] = [];
  let top = -Infinity;
  for (const item of items) {
    const r = item.node.getBoundingClientRect();
    if (r.top > top + r.height * 0.5) {
      lines.push([]);
      top = r.top;
    }
    lines[lines.length - 1].push(item);
  }
  lines.forEach((line, row) => {
    const per = Math.min(12, 380 / line.length);
    line.forEach((item, col) => { item.at = row * 90 + col * per; });
  });

  const started = performance.now();
  let id = 0;
  const finish = () => {
    window.clearInterval(id);
    restores.forEach((fn) => fn());
  };
  const tick = () => {
    const t = performance.now() - started;
    let pending = false;
    for (const item of items) {
      if (item.done) continue;
      if (t < item.at) { pending = true; continue; }
      if (item.media) {
        item.node.style.visibility = item.vis;
        item.done = true;
      } else if (t < item.at + 110) {
        pending = true;
        item.node.classList.remove('is-wait');
        if (item.node.textContent?.trim()) item.node.dataset.g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      } else {
        item.node.classList.remove('is-wait');
        delete item.node.dataset.g;
        item.done = true;
      }
    }
    if (!pending) { finish(); done(); }
  };
  tick();
  id = window.setInterval(tick, 40);
  return finish;
};

/* ── lines: a staircase mask, one line at a time, each line in 3 steps ── */
const lines: Effect = (el, _later, done) => {
  const cs = getComputedStyle(el);
  const h = el.clientHeight;
  let lh = parseFloat(cs.lineHeight);
  if (Number.isNaN(lh)) lh = parseFloat(cs.fontSize) * 1.2;
  const n = Math.max(1, Math.round(h / lh));
  const line = h / n;
  const SUB = 3;
  const frames: Keyframe[] = [];
  const shape = (y: number, x: number) =>
    `polygon(0 0, 100% 0, 100% ${y}px, ${x}% ${y}px, ${x}% ${y + line}px, 0 ${y + line}px)`;
  for (let i = 0; i < n; i++) for (let k = 1; k <= SUB; k++) frames.push({ clipPath: shape(i * line, (k / SUB) * 100), easing: 'steps(1, end)' });
  frames.unshift({ clipPath: shape(0, 0), easing: 'steps(1, end)' });
  frames.push({ clipPath: shape(h, 100) });
  const run = el.animate(frames, { duration: n * SUB * 26, fill: 'backwards' });
  run.onfinish = done;
  return () => run.cancel();
};

/* ── tiles: a canvas in the colour behind the element, cleared block by block ── */
const tiles: Effect = (el, later, done) => {
  if (el.matches(VOID)) {
    /* nothing can go inside an <img>: a stepped mask from the top instead */
    const run = el.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 360, easing: 'steps(8, end)' });
    run.onfinish = done;
    return () => run.cancel();
  }
  const position = el.style.position;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  const w = el.offsetWidth + 2;
  const h = el.offsetHeight + 2;
  const cell = w >= 900 ? 24 : w >= 360 ? 16 : 12;
  const canvas = document.createElement('canvas');
  canvas.className = 'ld-px';
  canvas.width = w;
  canvas.height = h;
  canvas.setAttribute('aria-hidden', 'true');
  el.append(canvas);
  const ctx = canvas.getContext('2d');
  const finish = () => {
    canvas.remove();
    el.style.position = position;
  };
  if (!ctx) { finish(); done(); return finish; }
  ctx.fillStyle = paper(el);
  ctx.fillRect(0, 0, w, h);
  const rows = Math.ceil(h / cell);
  const cells: [number, number, number][] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < w; x += cell) cells.push([x, y * cell, y / rows * 0.6 + Math.random() * 0.4]);
  cells.sort((a, b) => a[2] - b[2]);
  const STEPS = 8;
  const per = Math.ceil(cells.length / STEPS);
  for (let k = 0; k < STEPS; k++) later(k * 45, () => {
    for (const [x, y] of cells.slice(k * per, (k + 1) * per)) ctx.clearRect(x, y, cell, cell);
    if (k === STEPS - 1) { finish(); done(); }
  });
  return finish;
};

/* ── list: children appear one after the other ── */
const list: Effect = (el, later, done) => {
  const kids = [...el.children] as HTMLElement[];
  const saved = kids.map((k) => k.style.visibility);
  kids.forEach((k) => { k.style.visibility = 'hidden'; });
  const finish = () => kids.forEach((k, i) => { k.style.visibility = saved[i]; });
  kids.forEach((k, i) => later(i * 60, () => {
    k.style.visibility = saved[i];
    if (i === kids.length - 1) done();
  }));
  if (!kids.length) done();
  return finish;
};

const EFFECTS: Record<Kind, Effect> = { decode, lines, tiles, list };

/* pages already loaded once show at once from then on (the inline script in app/layout.tsx reads the same key) */
const SEEN = 'garpez-seen';
function seenPages(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(SEEN) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
function markSeen(path: string) {
  try {
    const list = seenPages();
    if (!list.includes(path)) localStorage.setItem(SEEN, JSON.stringify([...list, path]));
  } catch { /* private mode: the reveal simply plays again */ }
}

/* React attaches its fiber to a node when it hydrates it. Nothing is written into markup before that:
   nodes (canvas, spans) break hydration, attributes give a mismatch warning in development. */
const hydrated = (el: HTMLElement) => Object.keys(el).some((key) => key.startsWith('__reactFiber$'));
/* the wave covers the old page for 1 s: start loading under it instead of after it */
const UNDER_WAVE = 300;
/* the first run after a full page load. If the inline script already gave up waiting (slow phone,
   JS later than its 2.5 s) the page is on screen: hiding it again to animate read as a flicker. */
let firstRun = true;

export default function Reveal() {
  const path = usePathname();
  useLayoutEffect(() => {
    const html = document.documentElement;
    const tv = path === '/tv' || path.startsWith('/tv/');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const main = document.querySelector<HTMLElement>('main.site-main');
    const late = firstRun && !html.classList.contains('ld');
    firstRun = false;
    if (late && main && path !== '/' && !tv) markSeen(path);
    if (late || path === '/' || tv || motion.matches || !main || seenPages().includes(path)) {
      html.classList.remove('ld', 'ld-on');
      return;
    }
    html.classList.add('ld', 'ld-on');

    const timers = new Set<number>();
    const later: Later = (ms, fn) => {
      const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };
    /* run fn once React owns el (gives up waiting after ~1.5 s) */
    const whenHydrated = (el: HTMLElement, fn: () => void, tries = 0) => {
      if (hydrated(el) || tries >= 90) fn();
      else later(16, () => whenHydrated(el, fn, tries + 1));
    };
    const waiting = new Map<HTMLElement, Kind>();
    const running = new Map<HTMLElement, () => void>();
    let queue: HTMLElement[] = [];
    let marked = false;

    /* show without an effect */
    const open = (el: HTMLElement) => {
      waiting.delete(el);
      io.unobserve(el);
      if (el.isConnected) whenHydrated(el, () => { el.dataset.ld = 'in'; });
    };
    const start = (el: HTMLElement) => {
      if (!waiting.has(el)) return;
      whenHydrated(el, () => {
        const kind = waiting.get(el);
        if (!kind) return;
        waiting.delete(el);
        io.unobserve(el);
        if (!marked) { marked = true; markSeen(path); }
        el.dataset.ld = 'in';
        running.set(el, EFFECTS[kind](el, later, () => running.delete(el)));
      });
    };

    const wave = document.querySelector('.pixel-wave');
    let held = !!wave?.classList.contains('is-on');
    if (held) later(UNDER_WAVE, () => { held = false; flush(); });
    const flush = () => {
      if (!queue.length || held) return;
      const batch = queue
        .filter((el) => waiting.has(el))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
      queue = [];
      batch.forEach(({ el }, i) => {
        const delay = Math.min(i, MAX_GAP) * GAP;
        if (delay) later(delay, () => start(el));
        else start(el);
      });
    };

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (!waiting.has(el)) continue;
        if (entry.isIntersecting) queue.push(el);
        else if (entry.boundingClientRect.bottom <= 0) open(el);
      }
      flush();
    }, { rootMargin: '0px 0px -8% 0px' });

    const scan = () => {
      const found = units(main);
      waiting.forEach((_, el) => { if (!el.isConnected || !found.has(el)) open(el); });
      found.forEach((kind, el) => {
        if (el.dataset.ld || waiting.has(el)) return;
        /* already scrolled past (back navigation): just show it */
        if (el.getBoundingClientRect().bottom <= 0) { open(el); return; }
        waiting.set(el, kind);
        io.observe(el);
      });
    };
    scan();
    const changes = new MutationObserver(scan);
    changes.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-load'] });

    /* keyboard users never wait for an animation */
    const onFocus = (event: FocusEvent) => {
      for (const el of waiting.keys()) if (el.contains(event.target as Node)) open(el);
    };
    main.addEventListener('focusin', onFocus);
    /* reduced motion switched on mid-visit: show everything, stop everything */
    const onMotion = () => {
      if (motion.matches) html.classList.remove('ld', 'ld-on');
    };
    motion.addEventListener('change', onMotion);

    /* Unmount does not show what is still waiting: the next run decides (it always comes,
       this lives in the shell). Writing here would touch markup React may not own yet. */
    return () => {
      timers.forEach(window.clearTimeout);
      timers.clear();
      running.forEach((finish) => finish());
      running.clear();
      io.disconnect();
      changes.disconnect();
      main.removeEventListener('focusin', onFocus);
      motion.removeEventListener('change', onMotion);
    };
  }, [path]);
  return null;
}
