'use client';

/*
 * Smooth wheel scrolling (Lenis). The page still scrolls the real window, so sticky
 * navbar, IntersectionObserver and scroll restoration keep working.
 * Touch keeps native scrolling. Off on /tv (full-screen set, no page scroll).
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

/* panels with their own scroll stay native */
const NATIVE = '.chat-thread, .menu, .cart';

export default function SmoothScroll() {
  const path = usePathname();
  const tv = path === '/tv' || path === '/tv/';
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (tv) return;
    const instance = new Lenis({
      autoRaf: true,
      lerp: 0.12,
      /* stops on its own while the mobile menu or the chat locks the page (overflow: hidden) */
      autoToggle: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => !!node.closest?.(NATIVE),
    });
    lenis.current = instance;
    return () => {
      instance.destroy();
      lenis.current = null;
    };
  }, [tv]);

  /* a new page starts from wherever the router puts it, with no leftover glide.
     (Not stop()/start(): with autoToggle they go through overflow and can stay stuck.) */
  useLayoutEffect(() => {
    lenis.current?.reset();
  }, [path]);

  return null;
}
