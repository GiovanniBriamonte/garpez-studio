'use client';

/* Project gallery: the blocks of src/site/projects.ts. Films are muted loops that play
   only while on screen (and never with reduced motion). */
import { useEffect, useRef } from 'react';
import type { Block } from '@/src/site/projects';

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

export default function ProjectGallery({ blocks }: { blocks: Block[] }) {
  return (
    <div className="pj-gallery">
      {blocks.map((b, i) => (
        <div key={i} className={`pj-blocco pj-blocco--${b.kind}`} style={{ '--r': b.ratio } as React.CSSProperties}>
          {b.items.map((src) => (
            <div key={src} className="pj-media" data-load="tiles">
              {isVideo(src) ? <Film src={src} /> : <img src={src} alt="" loading="lazy" decoding="async" />}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
