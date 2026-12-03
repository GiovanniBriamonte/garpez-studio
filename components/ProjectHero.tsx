'use client';

/* Project hero: the film plays on its own, with no play badge or progress bar.
   Its first frame (poster) shows while it loads, so the frame is never an empty box. */
import { useEffect, useRef } from 'react';

export default function ProjectHero({ src, image, poster }: { src?: string; image?: string; poster?: string }) {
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
    <div className="pj-hero pj-hero--film" data-load="tiles">
      <div className="pj-hero-frame">
        {image ? (
          <img className="pj-hero-video" src={image} alt="" fetchPriority="high" />
        ) : (
          <video ref={v} className="pj-hero-video" src={src} poster={poster} muted loop playsInline preload="metadata" />
        )}
      </div>
    </div>
  );
}
