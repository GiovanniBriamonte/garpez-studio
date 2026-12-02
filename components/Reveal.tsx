'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';

const pieces = '[data-reveal="self"], [data-reveal="pixels"], [data-reveal="children"] > *';
const glyphs = '#%&@*+=<>/?$01';

// Overlay each word in its original box so line breaks and accessible text stay stable.
function decode(title: HTMLElement) {
  const words = Array.from(title.querySelectorAll<HTMLElement>(':scope > span:not([aria-hidden])'));
  const rows = [...new Set(words.map(word => word.offsetTop))].sort((a, b) => a - b);
  const starts = words.map(word => rows.indexOf(word.offsetTop) * 55);
  const start = performance.now();
  function paint() {
    const elapsed = performance.now() - start;
    words.forEach((word, i) => {
      const value = word.textContent ?? '';
      const resolved = Math.floor((elapsed - starts[i]) / 14);
      if (resolved >= value.length) delete word.dataset.glyph;
      else word.dataset.glyph = Array.from(value, (char, j) =>
        j < resolved || char === ' ' ? char : glyphs[Math.floor(Math.random() * glyphs.length)]
      ).join('');
    });
  }
  paint();
  const timer = window.setInterval(() => {
    paint();
    if (words.every(word => word.dataset.glyph === undefined)) window.clearInterval(timer);
  }, 35);
  return () => {
    window.clearInterval(timer);
    words.forEach(word => delete word.dataset.glyph);
  };
}

export default function Reveal() {
  const path = usePathname();
  useLayoutEffect(() => {
    const main = document.querySelector('main');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!main || motion.matches) return;
    const seen = new WeakSet<Element>();
    const pending = new Set<HTMLElement>();
    const runs = new Set<Animation>();
    let stopDecode: (() => void) | undefined;

    function expose(el: HTMLElement) {
      pending.delete(el);
      observer.unobserve(el);
      delete el.dataset.revealPending;
    }
    const observer = new IntersectionObserver(entries => {
      const counts = new Map<Element | null, number>();
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (!pending.has(el)) continue;
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
        expose(el);
        if (!entry.isIntersecting || motion.matches) continue;
        if (el.dataset.reveal === 'pixels') {
          stopDecode = decode(el);
          continue;
        }
        const mobile = innerWidth < 768;
        if (el.parentElement?.dataset.revealMotion === 'glide') {
          const glide = el.animate([
            { transform: `translateY(${mobile ? 6 : 10}px)` },
            { transform: 'translateY(0)' },
          ], { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          runs.add(glide);
          glide.onfinish = () => runs.delete(glide);
          continue;
        }
        const index = counts.get(el.parentElement) ?? 0;
        counts.set(el.parentElement, index + 1);
        const run = el.animate([
          { transform: 'translateY(' + (mobile ? 12 : 24) + 'px)', clipPath: 'inset(0 0 100% 0)' },
          { transform: 'translateY(0)', clipPath: 'inset(0)' },
        ], { duration: mobile ? 220 : 300, delay: Math.min(index, 3) * (mobile ? 25 : 50), easing: 'steps(4, end)', fill: 'backwards' });
        runs.add(run);
        run.onfinish = () => runs.delete(run);
      }
    }, { rootMargin: '0px 0px -4% 0px' });
    function scan() {
      pending.forEach(el => { if (!el.isConnected || !el.matches(pieces)) expose(el); });
      main?.querySelectorAll<HTMLElement>(pieces).forEach(el => {
        if (seen.has(el) || motion.matches) return;
        seen.add(el);
        if (el.getBoundingClientRect().bottom <= 0) return;
        pending.add(el);
        el.dataset.revealPending = '';
        observer.observe(el);
      });
    }
    scan();
    const changes = new MutationObserver(scan);
    changes.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-reveal'] });
    const onFocus = (event: Event) => {
      const el = (event.target as Element).closest<HTMLElement>('[data-reveal-pending]');
      if (el) expose(el);
    };
    const reset = () => {
      pending.forEach(expose);
      runs.forEach(run => run.cancel());
      runs.clear();
      stopDecode?.();
    };
    main.addEventListener('focusin', onFocus);
    motion.addEventListener('change', reset);
    return () => {
      changes.disconnect();
      reset();
      observer.disconnect();
      motion.removeEventListener('change', reset);
      main.removeEventListener('focusin', onFocus);
    };
  }, [path]);
  return null;
}
