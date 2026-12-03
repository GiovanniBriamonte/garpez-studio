'use client';

/* Project gallery: the blocks of src/site/projects.ts. Films are muted loops that play
   only while on screen (and never with reduced motion). */
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Block, Media } from '@/src/site/projects';

const isVideo = (src: string) => /\.(mp4|webm|mov)$/i.test(src);

function Film({ src }: { src: string }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <video ref={v} src={src} muted loop playsInline preload="metadata" aria-hidden="true" />;
}

function Piece({ m }: { m: Media }) {
  return (
    <div className="pj-media" data-crop={m.crop} style={{ '--r': m.r } as CSSProperties} data-load="tiles">
      {isVideo(m.src) ? <Film src={m.src} /> : <img src={m.src} alt="" loading="lazy" decoding="async" />}
    </div>
  );
}

/* On phones (decided 3/12): squares and portraits in a group become an Instagram-style
   carousel, one piece at a time with dots; anything with a landscape piece stacks.
   Never a half-cut piece peeking at the edge. */
function mobile(items: Media[]) {
  return items.length > 1 && items.every((m) => m.r <= 1) ? 'carousel' : 'stack';
}

function Strip({ items, className }: { items: Media[]; className: string }) {
  const mode = mobile(items);
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = strip.current;
    if (!el || mode !== 'carousel') return;
    const on = () => setAt(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, [mode]);
  return (
    <>
      <div ref={strip} className={className} data-mob={mode}>
        {items.map((m) => (
          <Piece key={m.src} m={m} />
        ))}
      </div>
      {mode === 'carousel' ? (
        <div className="pj-dots" aria-hidden="true">
          {items.map((m, i) => (
            <span key={m.src} data-on={i === at ? '' : undefined} />
          ))}
        </div>
      ) : null}
    </>
  );
}

/* a plain row at the top of the page, in place of the film (Vegman) */
export function HeroRow({ items }: { items: Media[] }) {
  return (
    <div className="pj-hero-row">
      <Strip items={items} className="pj-blocco pj-blocco--row" />
    </div>
  );
}

export default function ProjectGallery({ blocks }: { blocks: Block[] }) {
  return (
    <div className="pj-gallery">
      {blocks.map((b, i) => (
        <div key={i} className="pj-blocco-wrap">
          <Strip items={b.items} className={`pj-blocco pj-blocco--${b.kind}`} />
        </div>
      ))}
    </div>
  );
}
