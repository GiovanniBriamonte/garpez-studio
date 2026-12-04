'use client';

import { useLayoutEffect } from 'react';
import type { RefObject } from 'react';

/* the first run after a full page load: if the inline script already dropped rv (JS later than
   its 4 s) the home is on screen, and the entry does not hide it again to replay */
let firstRun = true;

const DESK = '(min-width: 1200px) and (prefers-reduced-motion: no-preference)';
const MOB = '(max-width: 1199px) and (prefers-reduced-motion: no-preference)';
/* phones: never wait longer than this for the 3D set before letting go */
const MOB_WAIT = 12000;

type ScreenRect = { cx: number; cy: number; w: number; h: number };

/* the cookie answer is in (phones autoplay only after it, see app/landing.tsx) */
function consentGiven() {
  try {
    const v = localStorage.getItem('garpez-cookies');
    return v === 'ok' || v === 'no';
  } catch {
    return false;
  }
}

/**
 * Home entry. Desktop: the reference timeline. Phones and tablets (4 dic): the same grammar on the
 * mobile layout, and the TV turns on only once the 3D set has loaded ("tv-ready" from
 * src/landing/tv-stage.js); until then a pixel LOADING sits where the set will be.
 */
export default function HomeReveal({ videoRef }: { videoRef: RefObject<HTMLVideoElement | null> }) {
  useLayoutEffect(() => {
    const html = document.documentElement;
    const late = firstRun && !html.classList.contains('rv');
    firstRun = false;
    const desk = window.matchMedia(DESK).matches;
    const mob = !desk && window.matchMedia(MOB).matches;
    if (late || (!desk && !mob)) {
      html.classList.remove('rv', 'rv-on');
      return;
    }
    /* rv-on tells the inline script in app/layout.tsx that the entry is running (else it drops rv after 4 s) */
    html.classList.add('rv', 'rv-on');
    const $ =(selector: string, root: ParentNode = document) => root.querySelector<HTMLElement>(selector);
    const speed = 2000 / 1220;
    const timers = new Set<number>();
    const intervals = new Set<number>();
    const animations: Animation[] = [];
    const restores: (() => void)[] = [];
    let done = false;
    const at = (ms: number, fn: () => void) => {
      const id = window.setTimeout(() => { timers.delete(id); if (!done) fn(); }, ms * speed);
      timers.add(id);
    };
    const every = (ms: number, fn: () => void) => {
      const id = window.setInterval(fn, ms);
      intervals.add(id);
      return id;
    };
    const animate = (el: Element | null, frames: Keyframe[], duration: number, easing: string) => {
      if (el) animations.push(el.animate(frames, { duration: duration * speed, easing, fill: 'both' }));
    };
    const show = (el: HTMLElement | null) => { if (el) el.style.visibility = 'visible'; };
    /* typing over the text, never in it (styles/reveal.css, [data-rv-type]): React keeps its own nodes.
       Typing into them left the clock frozen at 0:00:00 and the bar reading PAUSE while playing. */
    const type = (el: HTMLElement | null, value: string, start = 0, per = 20) => {
      if (!el) return;
      el.dataset.rvType = '';
      restores.push(() => { delete el.dataset.rvType; });
      [...value].forEach((_, i) => at(start + i * per, () => { el.dataset.rvType = value.slice(0, i + 1); }));
    };
    const stage = $('.home-stage');
    const video = videoRef.current;
    if (!stage || !video) { html.classList.remove('rv', 'rv-on'); return; }
    video.pause();
    try { video.currentTime = 0; } catch { /* metadata may not have loaded */ }

    const crt = document.createElement('div');
    crt.className = 'rv-crt';
    crt.innerHTML = '<div class="rv-crt-line"></div><canvas class="rv-noise" width="160" height="120"></canvas>';
    /* phones: the screen's rect comes with "tv-ready"; until then the CRT stays out of the page */
    let screen: ScreenRect | null = null;
    const place = () => {
      const w = stage.offsetWidth;
      const h = stage.offsetHeight;
      if (mob) {
        if (!screen) return;
        Object.assign(crt.style, { left: `${screen.cx - screen.w / 2}px`, top: `${screen.cy - screen.h / 2}px`, width: `${screen.w}px`, height: `${screen.h}px`, borderRadius: `${screen.w * 0.047}px` });
        return;
      }
      /* radius scales with the set: 22px at 1440×900 (stage 653px wide), checked against the 3D screen at 1440 and 2088 */
      Object.assign(crt.style, { left: `${w * 0.1449}px`, top: `${h * 0.1522}px`, width: `${w * 0.7103}px`, height: `${h * 0.5834}px`, borderRadius: `${w * 0.0337}px` });
    };
    if (desk) stage.append(crt);
    place();
    window.addEventListener('resize', place);

    const decode = (root: HTMLElement | null) => {
      if (!root) return;
      show(root);
      const chars: { span: HTMLSpanElement; delay: number }[] = [];
      const restore: (() => void)[] = [];
      let line = 0, col = 0;
      const walk = (node: Node) => {
        for (const child of [...node.childNodes]) {
          if (child.nodeName === 'BR') { line++; col = 0; }
          else if (child.nodeType === Node.TEXT_NODE && child.textContent) {
            const frag = document.createDocumentFragment();
            const spans = [...child.textContent].map(char => {
              const span = document.createElement('span');
              span.className = 'rv-c is-wait';
              span.textContent = char;
              frag.append(span);
              chars.push({ span, delay: line * 90 + col++ * 12 });
              return span;
            });
            child.parentNode?.replaceChild(frag, child);
            restore.push(() => { if (spans[0]?.isConnected) { spans[0].before(child); spans.forEach(s => s.remove()); } });
          } else if (child.nodeType === Node.ELEMENT_NODE) walk(child);
        }
      };
      walk(root);
      const started = performance.now();
      const glyphs = '#%&@*+=<>/?$01';
      let id = 0;
      const end = () => { window.clearInterval(id); intervals.delete(id); restore.forEach(fn => fn()); };
      restores.push(end);
      id = every(40, () => {
        const elapsed = performance.now() - started;
        let pending = false;
        for (const { span, delay } of chars) {
          if (elapsed < delay) pending = true;
          else if (elapsed < delay + 110) {
            pending = true;
            span.classList.remove('is-wait');
            if (span.textContent?.trim()) span.dataset.g = glyphs[(Math.random() * glyphs.length) | 0];
          } else { span.classList.remove('is-wait'); delete span.dataset.g; }
        }
        if (!pending) end();
      });
    };
    const dissolve = (el: HTMLElement | null) => {
      if (!el) return;
      const originalPosition = el.style.position;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const canvas = document.createElement('canvas');
      canvas.className = 'rv-px';
      canvas.width = el.offsetWidth + 2;
      canvas.height = el.offsetHeight + 2;
      el.append(canvas);
      show(el);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = getComputedStyle(document.body).backgroundColor || '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const cells: [number, number][] = [];
      for (let y = 0; y < canvas.height; y += 16) for (let x = 0; x < canvas.width; x += 16) cells.push([x, y]);
      for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      const per = Math.ceil(cells.length / 8);
      for (let k = 0; k < 8; k++) at(k * 45, () => {
        cells.slice(k * per, (k + 1) * per).forEach(([x, y]) => ctx.clearRect(x, y, 16, 16));
        if (k === 7) canvas.remove();
      });
      restores.push(() => { canvas.remove(); el.style.position = originalPosition; });
    };
    const cleanup = () => {
      timers.forEach(window.clearTimeout);
      intervals.forEach(window.clearInterval);
      animations.forEach(a => a.cancel());
      restores.forEach(fn => fn());
      crt.remove();
      window.removeEventListener('resize', place);
      window.removeEventListener('pointerdown', skip, true);
      window.removeEventListener('keydown', skip, true);
      document.querySelectorAll<HTMLElement>('.rv-px, .rv-load').forEach(el => el.remove());
      stage.removeEventListener('tv-ready', onReady);
      [stage, $('.home-about'), $('.home-deck'), $('.home-card'), $('.cookie--desk'), $('.visits--desk'), $('.talk--float'), $('.nav-logo'), $('.nav-voci'), $('.nav-onair'), $('.nav-sound'), $('.osd-play'), $('.osd-ch'), $('.osd-time'),
        $('.nav--mob .nav-logo'), $('.nav--mob .nav-menu'), $('.nav--mob .nav-sound'), $('.home-reel--mob'), $('.visits--mob'), $('.talk--inline'), $('.cookie--tv')].forEach(el => { if (el) el.style.visibility = ''; });
    };
    const finish = () => {
      if (done) return;
      done = true;
      cleanup();
      html.classList.remove('rv', 'rv-on');
      /* phones play only after the cookie answer, as app/landing.tsx does */
      if (desk || consentGiven()) video.play().catch(() => {});
    };
    const skip = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.type === 'pointerdown') {
        const swallow = (click: MouseEvent) => { click.preventDefault(); click.stopImmediatePropagation(); };
        window.addEventListener('click', swallow, { capture: true, once: true });
        window.setTimeout(() => window.removeEventListener('click', swallow, true), 500);
      }
      finish();
    };
    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('keydown', skip, true);

    // Reference times shifted by 1080 ms: the bar is down at frame zero.
    const play = $('.osd-play');
    show(play);
    type($('.osd-state > span'), 'PLAY', 0, 40);
    show($('.osd-ch'));
    type($('.osd-ch'), 'CH 01  GARPEZ.TV', 60);
    show($('.osd-time'));
    type($('.osd-time-value'), '0:00:00', 200, 30);
    const navIn = (selectors: string[]) => selectors.forEach((selector, i) => at(i * 70, () => {
      const el = $(selector); show(el);
      animate(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 240, 'steps(6, end)');
    }));
    const stageIn = () => { show(stage); animate(stage, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 360, 'steps(9, end)'); };
    /* the visit counter: label typed, the number counts up */
    const countUp = (visits: HTMLElement | null) => {
      const label = visits && $('.visits-label', visits);
      const number = visits && $('.visits-num', visits);
      if (!visits || !number) return;
      show(visits);
      type(label, label?.textContent ?? '', 0, 20);
      const target = Number(number.textContent);
      restores.push(() => { number.textContent = String(target).padStart(7, '0'); });
      for (let k = 0; k <= 16; k++) at(k * 30, () => { number.textContent = String(Math.round(target * k / 16)).padStart(7, '0'); });
    };
    /* the set turns on: white line, it opens, snow, then the picture */
    const turnOn = (then?: () => void) => {
      try { video.currentTime = 0; } catch { /* metadata may not have loaded */ }
      if (desk || consentGiven()) video.play().catch(() => {});
      const line = $('.rv-crt-line', crt);
      animate(line, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 150, 'steps(6, end)');
      at(150, () => animate(line, [{ transform: 'scaleY(1)' }, { transform: `scaleY(${crt.offsetHeight / 4})` }], 120, 'steps(4, end)'));
      at(270, () => {
        if (line) line.style.display = 'none';
        crt.style.background = 'transparent';
        const noise = crt.querySelector<HTMLCanvasElement>('.rv-noise');
        if (!noise) return;
        noise.style.opacity = '1';
        const ctx = noise.getContext('2d');
        const draw = () => {
          if (!ctx) return;
          const img = ctx.createImageData(noise.width, noise.height);
          for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.random() * 255;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
          }
          ctx.putImageData(img, 0, 0);
        };
        draw();
        const id = every(50, draw);
        at(200, () => { animate(noise, [{ opacity: 1 }, { opacity: 0 }], 160, 'steps(4, end)'); at(160, () => { window.clearInterval(id); intervals.delete(id); crt.remove(); then?.(); }); });
      });
    };

    /* phones: "tv-ready" may come before the listener (data-tv-ready) or long after the timeline */
    let tvState: 'wait' | 'ready' | 'none' = 'wait';
    let stageUp = false;
    let load: HTMLElement | null = null;
    const onTv = (rect: ScreenRect | null) => {
      if (tvState !== 'wait') return;
      tvState = rect ? 'ready' : 'none';
      screen = rect;
      /* the screen stays black until the turn-on, as on desktop */
      if (rect) { place(); stage.append(crt); }
      if (stageUp) power();
    };
    function onReady(event: Event) { onTv((event as CustomEvent<ScreenRect | null>).detail ?? null); }
    const power = () => {
      if (tvState === 'wait') {
        /* not here yet: pixel LOADING with the tape squares where the set will be */
        if (!load) {
          load = document.createElement('div');
          load.className = 'rv-load';
          load.innerHTML = '<span>LOADING</span><span class="rv-load-tape">' + '<i></i>'.repeat(10) + '</span>';
          stage.append(load);
          const cells = [...load.querySelectorAll('i')];
          let k = 0;
          every(120, () => { cells.forEach((c, i) => c.classList.toggle('on', i <= k % (cells.length + 1) - 1)); k++; });
        }
        return;
      }
      load?.remove();
      load = null;
      if (tvState === 'none') return void at(0, () => { dissolve($('.cookie--tv')); at(400, finish); });
      turnOn(() => { dissolve($('.cookie--tv')); at(400, finish); });
    };
    if (desk) {
      navIn(['.nav-logo', '.nav-voci', '.nav-onair', '.nav-sound']);
      at(40, stageIn);
      at(120, () => decode($('.home-about')));
      at(220, () => dissolve($('.cookie--desk')));
      at(300, () => dissolve($('.home-deck')));
      at(400, () => dissolve($('.home-card')));
      at(420, () => turnOn());
      at(470, () => countUp($('.visits--desk')));
      at(670, () => { const el = $('.talk--float'); show(el); animate(el, [{ transform: 'translateX(calc(100% + 96px))' }, { transform: 'translateX(0)' }], 250, 'steps(5, end)'); });
      at(1220, finish);
    } else {
      /* phones and tablets: same pieces, top to bottom */
      navIn(['.nav--mob .nav-logo', '.nav--mob .nav-menu', '.nav--mob .nav-sound']);
      at(60, () => dissolve($('.home-reel--mob')));
      at(120, () => decode($('.home-about')));
      at(260, () => countUp($('.visits--mob')));
      at(300, () => dissolve($('.talk--inline')));
      at(360, stageIn);
      at(420, () => { stageUp = true; power(); });
      const known = stage.dataset.tvReady;
      if (known) onTv(known === 'none' ? null : (JSON.parse(known) as ScreenRect));
      else stage.addEventListener('tv-ready', onReady);
      /* the set never came: let go, it fades in on its own when it does */
      at(MOB_WAIT / speed, finish);
    }
    return () => { done = true; cleanup(); html.classList.remove('rv', 'rv-on'); };
  }, [videoRef]);
  return null;
}
