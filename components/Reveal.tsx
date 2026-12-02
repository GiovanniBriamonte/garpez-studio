'use client';

/*
 * Elements reveal on scroll (info, store).
 * A group is data-reveal="self" | "items" | "children".
 * Pieces inside a group that enter the viewport together hop up one after
 * another, in the same stepped ticks as the rest of the UI. Each group
 * keeps its own distance (--reveal-y) and gap (--reveal-step).
 * Off-screen pieces wait. Cards the store filter swaps in pop on their own.
 */
import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';

function isEl(node: Element): node is HTMLElement {
  return node instanceof HTMLElement;
}

function reduced() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function itemsOf(group: HTMLElement): HTMLElement[] {
  const mode = group.getAttribute('data-reveal');
  if (mode === 'self') return [group];
  if (mode === 'children') return [...group.children].filter(isEl);
  return [...group.querySelectorAll('[data-reveal-item]')].filter((el): el is HTMLElement => {
    return el instanceof HTMLElement && el.closest('[data-reveal]') === group;
  });
}

/* an animation id, not an attribute: the dev overlay treats extra attributes as a hydration mismatch */
function shown(el: HTMLElement) {
  return el.getAnimations().some((a) => a.id === 'reveal-in' || a.id === 'reveal-hold');
}

function play(group: HTMLElement, els: HTMLElement[]) {
  const step = parseFloat(getComputedStyle(group).getPropertyValue('--reveal-step')) || 80;
  const y = getComputedStyle(group).getPropertyValue('--reveal-y').trim() || '16px';
  els.forEach((el, i) => {
    const delay = i * step;
    el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 1,
      delay,
      easing: 'steps(1, jump-start)',
      fill: 'forwards',
      id: 'reveal-in',
    });
    el.animate([{ transform: `translateY(${y})` }, { transform: 'translateY(0px)' }], {
      duration: 360,
      delay,
      easing: 'steps(4, end)',
      fill: 'forwards',
      id: 'reveal-up',
    });
  });
}

/* the store filter pops the cards itself; don't also hop the ones it just swapped in */
function gridIsFading(group: HTMLElement) {
  return (
    group.style.pointerEvents === 'none' ||
    group.style.opacity === '0' ||
    group.getAnimations().some((a) => a.playState === 'running')
  );
}

function pendingItem(node: Element, main: Element): HTMLElement | null {
  const marked = node.closest('[data-reveal-item]');
  if (marked instanceof HTMLElement && !shown(marked)) {
    if (marked.closest('[data-reveal]')?.getAttribute('data-reveal') === 'items') return marked;
  }
  let el: Element | null = node;
  while (el && el !== main) {
    if (el instanceof HTMLElement && !shown(el)) {
      if (el.getAttribute('data-reveal') === 'self') return el;
      if (el.parentElement?.getAttribute('data-reveal') === 'children') return el;
    }
    el = el.parentElement;
  }
  return null;
}

export default function Reveal() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const main = document.querySelector('.site-main');
    if (!(main instanceof HTMLElement)) return;
    const root = document.body;
    if (reduced()) {
      root.removeAttribute('data-reveal-boot');
      return;
    }

    const groups = [...main.querySelectorAll('[data-reveal]')].filter(isEl);
    root.setAttribute('data-reveal-live', '');

    const pending = new Set<HTMLElement>();
    for (const group of groups) {
      for (const el of itemsOf(group)) {
        if (!shown(el)) pending.add(el);
      }
    }

    const groupOf = (el: HTMLElement) => {
      if (el.getAttribute('data-reveal') === 'self') return el;
      const group = el.closest('[data-reveal]');
      return group instanceof HTMLElement ? group : null;
    };

    /* anything whose top has crossed the line, including pieces a fast scroll jumped over */
    const release = () => {
      const line = (window.innerHeight || document.documentElement.clientHeight) * 0.9;
      const byGroup = new Map<HTMLElement, HTMLElement[]>();
      for (const el of pending) {
        if (!el.isConnected || shown(el)) {
          pending.delete(el);
          continue;
        }
        if (el.getBoundingClientRect().top >= line) continue;
        const group = groupOf(el);
        if (!group) continue;
        const list = byGroup.get(group) ?? [];
        list.push(el);
        byGroup.set(group, list);
        pending.delete(el);
      }
      for (const [group, els] of byGroup) {
        const order = itemsOf(group);
        els.sort((a, b) => order.indexOf(a) - order.indexOf(b));
        play(group, els);
      }
    };

    root.removeAttribute('data-reveal-boot');

    /* after hydration, so the dev overlay doesn't treat data-show as a mismatch */
    let frame = 0;
    const releaseSoon = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        release();
      });
    };

    const io = new IntersectionObserver(() => releaseSoon(), { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    pending.forEach((el) => io.observe(el));
    releaseSoon();

    const mos = groups
      .filter((group) => group.getAttribute('data-reveal') === 'children')
      .map((group) => {
        const mo = new MutationObserver(() => {
          if (!group.isConnected) return;
          const fresh = itemsOf(group).filter((el) => !shown(el));
          if (!fresh.length) return;
          /* before paint, so a fading grid never shows a blank cell */
          /* the filter's own pop is the motion; just don't cover the new cards */
          if (gridIsFading(group)) return;
          for (const el of fresh) {
            pending.add(el);
            io.observe(el);
          }
          releaseSoon();
        });
        mo.observe(group, { childList: true });
        return mo;
      });

    const onFocus = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const item = pendingItem(target, main);
      if (!item) return;
      const group = groupOf(item);
      if (!group) return;
      play(group, [item]);
      pending.delete(item);
    };
    main.addEventListener('focusin', onFocus);

    window.addEventListener('scroll', releaseSoon, { passive: true });

    return () => {
      io.disconnect();
      mos.forEach((mo) => mo.disconnect());
      main.removeEventListener('focusin', onFocus);
      window.removeEventListener('scroll', releaseSoon);
      if (frame) cancelAnimationFrame(frame);
      root.removeAttribute('data-reveal-live');
    };
  }, [pathname]);

  return null;
}
