'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createGlitchOverlay } from '../src/transition/glitch-overlay';
import { createPixelWave } from '../src/transition/pixel-wave';
import { freezePage } from '../src/transition/freeze';
import { armTvOn, reveal, setArrival } from '../src/transition/store';
import { ChannelNav, type NavOptions } from '../src/site/nav';
import { SoundProvider } from '../src/site/sound';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TalkButton from '../components/TalkButton';
import Chat from '../components/Chat';
import Toaster from '../components/Toast';
import Effects from '../components/Effects';
import Reveal from '../components/Reveal';
import SmoothScroll from '../components/SmoothScroll';
import CartDrawer from '../components/CartDrawer';

/* kept for the old imports (landing, television) */
export { useChannelNav } from '../src/site/nav';

const ChannelNavProvider = ChannelNav.Provider;

/* plain links (logo, privacy, back from /tv): 'wave' = pixel wave, 'glitch' = static tear */
const PLAIN_NAV: 'wave' | 'glitch' = 'wave';
/* glitch timings */
const COVER_MS = 170;
const RELEASE_MS = 420;
/* pixel wave: one pass across the screen */
const WAVE_MS = 1000;
/* after the dive: longer tear so the /tv zoom-out can be seen through it */
const DIVE_RELEASE_MS = 620;
/* never stay covered longer than this if the route is slow */
const SAFETY_MS = 2000;

type Pending = { href: string; kind: 'dive' | 'wave' | 'glitch'; safety: number };

/* the /tv channels' fonts (app/layout.tsx, preload off): fetched once the page has loaded and is idle,
   so the first frames on /tv have them without slowing the first load */
const TV_FONTS: [string, string][] = [
  ['700', '--font-fredoka'],
  ['400', '--font-serif'],
  ['900', '--font-doto'],
  ['500', '--font-chakra'],
  ['italic 500', '--font-chakra'],
  ['700', '--font-chakra'],
  ['italic 700', '--font-chakra'],
];
function warmTvFonts() {
  if (!document.fonts?.load) return;
  const css = getComputedStyle(document.documentElement);
  for (const [style, variable] of TV_FONTS) {
    const family = css.getPropertyValue(variable).split(',')[0].trim();
    if (family) document.fonts.load(`${style} 16px ${family}`).catch(() => {});
  }
}

export default function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<ReturnType<typeof createGlitchOverlay> | null>(null);
  const waveRef = useRef<ReturnType<typeof createPixelWave> | null>(null);
  const pendingRef = useRef<Pending | null>(null);

  useEffect(() => {
    let idle = 0;
    const later = () => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(warmTvFonts, { timeout: 4000 }) : window.setTimeout(warmTvFonts, 2000);
    };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
    return () => {
      window.removeEventListener('load', later);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const waveCanvas = waveCanvasRef.current;
    if (!canvas || !waveCanvas) return;
    const overlay = createGlitchOverlay(canvas);
    const wave = createPixelWave(waveCanvas);
    overlayRef.current = overlay;
    waveRef.current = wave;
    return () => {
      overlay.destroy();
      wave.destroy();
      overlayRef.current = null;
      waveRef.current = null;
    };
  }, []);

  const open = () => {
    const pending = pendingRef.current;
    if (!pending) return;
    window.clearTimeout(pending.safety);
    /* the wave clears its own pending state when the pass ends */
    if (pending.kind === 'wave') return;
    pendingRef.current = null;
    const { kind } = pending;
    /* let the new page paint once under the cover, then open it */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const overlay = overlayRef.current;
        if (!overlay) return;
        const ms = kind === 'dive' ? DIVE_RELEASE_MS : RELEASE_MS;
        document.body.classList.remove('is-diving');
        reveal(ms);
        overlay.release(ms);
      }),
    );
  };

  const go = (href: string, options: NavOptions = {}) => {
    if (href === pathname || pendingRef.current) return;
    /* home → /tv arrives with the set already on; a named channel tunes that station */
    if (href === '/tv' && pathname === '/') armTvOn(options.channel ?? null);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const overlay = overlayRef.current;
    const wave = waveRef.current;
    if (reduce || !overlay || !wave) {
      router.push(href);
      return;
    }
    const kind = options.from === 'dive' ? 'dive' : PLAIN_NAV;
    const safety = window.setTimeout(open, SAFETY_MS);
    pendingRef.current = { href, kind, safety };
    if (kind === 'dive') {
      setArrival('dive');
      overlay.hold();
      router.push(href);
    } else if (kind === 'wave') {
      /* freeze the old page, load the new one underneath, let the band cut through.
         Going home sweeps back the other way. */
      let ghost: ReturnType<typeof freezePage> = null;
      try {
        ghost = freezePage();
      } catch {
        ghost = null;
      }
      router.push(href);
      wave.sweep(href === '/' ? -1 : 1, WAVE_MS, ghost).then(() => {
        const p = pendingRef.current;
        if (p && p.kind === 'wave') {
          window.clearTimeout(p.safety);
          pendingRef.current = null;
        }
      });
    } else {
      overlay.cover(COVER_MS).then(() => router.push(href));
    }
  };

  useLayoutEffect(() => {
    const pending = pendingRef.current;
    if (pending && pathname === pending.href) open();
  }, [pathname]);

  const tv = pathname === '/tv' || pathname === '/tv/';
  const home = pathname === '/';

  /* /tv sits under the navbar, full screen, without the footer (the landing has none either) */
  useEffect(() => {
    document.body.classList.toggle('tv-mode', tv);
  }, [tv]);

  return (
    <SoundProvider>
      <ChannelNavProvider value={go}>
        <div className="site-frame">
          <Navbar />
          <main className="site-main">{children}</main>
          {tv || home ? null : <Footer />}
        </div>
        <TalkButton className="talk--float" />
        <Chat />
        <CartDrawer />
        <Toaster />
        <Effects />
        <Reveal />
        <SmoothScroll />
        <canvas ref={waveCanvasRef} className="pixel-wave" aria-hidden="true" />
        <canvas ref={canvasRef} className="channel-wipe" aria-hidden="true" />
      </ChannelNavProvider>
    </SoundProvider>
  );
}
