'use client';

/* Project gallery: the blocks of src/site/projects.ts. Films are muted loops that play
   only while on screen (and never with reduced motion). */
import { useEffect, useRef } from 'react';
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
    <div className="pj-media" style={{ '--r': m.r } as CSSProperties} data-load="tiles">
      {isVideo(m.src) ? <Film src={m.src} /> : <img src={m.src} alt="" loading="lazy" decoding="async" />}
    </div>
  );
}

/* On phones: portrait or square pairs stay side by side, three or more scroll sideways,
   anything with a landscape piece stacks. */
function mobile(items: Media[]) {
  if (items.length >= 3) return 'scroll';
  return items.every((m) => m.r <= 1) ? 'side' : 'stack';
}

/* pieces on the grey stage, all at one height, as big as the stage allows */
export function Stage({ items, hero }: { items: Media[]; hero?: boolean }) {
  const sum = items.reduce((t, m) => t + m.r, 0);
  return (
    <div className={hero ? 'pj-stage pj-stage--hero' : 'pj-stage'} style={{ '--sum': sum, '--n': items.length } as CSSProperties}>
      <div className="pj-stage-in" data-mob={mobile(items)}>
        {items.map((m) => (
          <Piece key={m.src} m={m} />
        ))}
      </div>
    </div>
  );
}

export default function ProjectGallery({ blocks }: { blocks: Block[] }) {
  return (
    <div className="pj-gallery">
      {blocks.map((b, i) =>
        b.kind === 'stage' ? (
          <Stage key={i} items={b.items} />
        ) : (
          <div key={i} className={`pj-blocco pj-blocco--${b.kind}`} data-mob={b.kind === 'row' ? mobile(b.items) : undefined}>
            {b.items.map((m) => (
              <Piece key={m.src} m={m} />
            ))}
          </div>
        ),
      )}
    </div>
  );
}
