'use client';

/*
 * Footer (Figma 182:12, desktop) and Footer · mobile (276:2603).
 * One DOM, two layouts: desktop from 1200px, the mobile one below.
 * Interactions (README §7.6): dot grid that turns yellow near the cursor
 * (desktop), wordmark letters that jump with a note, Copy email.
 */
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useChannelNav } from '@/src/site/nav';
import { SFX, useSound } from '@/src/site/sound';
import { EMAIL, INSTAGRAM_URL, LINKEDIN_URL } from '@/src/site/links';
import { Ladybug } from './icons';
import { SmallButton } from './ui';
import { toast } from './Toast';
import { WORDMARK_LETTERS } from './wordmark';

/* dot grid: 2×2 dots every 24px from (16,16), white at 14%; yellow within 110px */
const DOT_PITCH = 24;
const DOT_SIZE = 2;
const DOT_ORIGIN = 16;
const DOT_REACH = 110;
const DOT_FADE = 140;

function DotGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const host = canvas.parentElement as HTMLElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let mx = -9999;
    let my = -9999;
    let raf = 0;

    const draw = () => {
      raf = 0;
      ctx.clearRect(0, 0, w, h);
      for (let y = DOT_ORIGIN; y < h; y += DOT_PITCH) {
        for (let x = DOT_ORIGIN; x < w; x += DOT_PITCH) {
          const d = Math.hypot(x + 1 - mx, y + 1 - my);
          if (d < DOT_REACH) {
            ctx.fillStyle = `rgba(255, 219, 45, ${Math.max(0, 1 - d / DOT_FADE)})`;
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
          }
          ctx.fillRect(x, y, DOT_SIZE, DOT_SIZE);
        }
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const size = () => {
      const dpr = window.devicePixelRatio || 1;
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      queue();
    };
    const move = (e: PointerEvent) => {
      if (reduce) return;
      const r = host.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      queue();
    };
    const leave = () => {
      mx = my = -9999;
      queue();
    };
    const ro = new ResizeObserver(size);
    ro.observe(host);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    size();
    return () => {
      ro.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="foot-dots" aria-hidden="true" />;
}

function Wordmark() {
  const { bip } = useSound();
  const cooldown = useRef<number[]>([]);
  const [jumping, setJumping] = useState<boolean[]>(() => WORDMARK_LETTERS.map(() => false));

  const jump = (i: number) => {
    const now = performance.now();
    if (now - (cooldown.current[i] ?? 0) < 500 + 320) return;
    cooldown.current[i] = now;
    bip([SFX.footerNotes[i]], 0.07, 0.12);
    setJumping((j) => j.map((v, k) => (k === i ? true : v)));
    window.setTimeout(() => setJumping((j) => j.map((v, k) => (k === i ? false : v))), 320);
  };

  return (
    <div className="foot-wordmark">
      <svg viewBox="0 -4 1928 319" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Garpez">
        {WORDMARK_LETTERS.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="currentColor"
            className={jumping[i] ? 'is-jumping' : undefined}
            onPointerEnter={() => jump(i)}
          />
        ))}
      </svg>
    </div>
  );
}

function CopyEmail() {
  const { bip } = useSound();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      /* clipboard blocked: the address is on screen anyway */
    }
    bip([...SFX.copy]);
    toast('email', 'Email copied');
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <SmallButton tint={copied ? 'verde' : 'giallo'} after={copied ? null : 'copia'} onClick={copy}>
      <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
    </SmallButton>
  );
}

export default function Footer() {
  const go = useChannelNav();
  const follow = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    go(href);
  };

  return (
    <footer className="foot on-blu">
      <DotGrid />

      <div className="foot-top">
        <p className="foot-headline">
          <span className="foot-label foot-label--got">Got</span>
          <span className="foot-label foot-label--a">
            <img src="/system/a-outline.png" alt="a" width={44} height={51} />
          </span>
          <span className="foot-label foot-label--project">project?</span>
          <Ladybug className="foot-ladybug" aria-hidden="true" />
          <span className="foot-break" aria-hidden="true" />
          <span className="foot-label foot-label--lets">Let&rsquo;s</span>
          <span className="foot-label foot-label--talk">talk.</span>
        </p>

        <div className="foot-contact">
          <span className="foot-kicker">General enquiries</span>
          <a className="foot-mail" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <CopyEmail />
        </div>
      </div>

      <hr className="foot-line" />

      <div className="foot-cols">
        <nav className="foot-col" aria-label="Pages">
          <span className="foot-kicker">Pages</span>
          <a href="/work" onClick={(e) => follow(e, '/work')}>Work</a>
          <a href="/info" onClick={(e) => follow(e, '/info')}>Info</a>
          <a href="/store" onClick={(e) => follow(e, '/store')}>Store</a>
        </nav>
        <nav className="foot-col" aria-label="Follow">
          <span className="foot-kicker">Follow</span>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener">Instagram</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener">LinkedIn</a>
        </nav>
        <div className="foot-col">
          <span className="foot-kicker">Studio</span>
          <span>Garpez AS · Org. 938725128</span>
          <span>Darres gate 12, 0175</span>
          <span>Oslo, Norway</span>
        </div>
        <div className="foot-col">
          <span className="foot-kicker">Legal</span>
          <a href="/privacy" onClick={(e) => follow(e, '/privacy')}>Privacy policy</a>
          <span>©2026 Garpez® All Rights Reserved</span>
        </div>
      </div>

      <Wordmark />
    </footer>
  );
}
