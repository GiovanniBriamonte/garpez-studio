'use client';

/* Project hero: the film plays on its own, with no play badge or progress bar. */
import { useEffect, useRef } from 'react';

export default function ProjectHero({ src, image }: { src?: string; image?: string }) {
  const v = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className={src || image ? 'pj-hero pj-hero--film' : 'pj-hero'} data-load="tiles">
      <div className="pj-hero-frame">
        {image ? (
          <img className="pj-hero-video" src={image} alt="" fetchPriority="high" />
        ) : src ? (
          <video ref={v} className="pj-hero-video" src={src} muted loop playsInline preload="metadata" />
        ) : (
          <span className="ph-label pj-hero-ph">Video del progetto · 16:9 · 0:20</span>
        )}
      </div>
    </div>
  );
}
