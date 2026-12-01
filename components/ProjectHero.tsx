'use client';

/* Project hero video 16:9 (Figma 128:2): OSD "▶ PLAY  CH 01  MARIVO  0:00:07" and a tape that follows the video. */
import { useEffect, useRef, useState } from 'react';
import { PauseIcon, PlayIcon } from './icons';

function timecode(s: number) {
  const t = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

export default function ProjectHero({ src, channel, name }: { src?: string; channel: string; name: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState({ playing: false, time: 0, progress: 0 });

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sync = () =>
      setState({ playing: !el.paused, time: el.currentTime, progress: el.duration ? el.currentTime / el.duration : 0 });
    ['timeupdate', 'play', 'pause', 'loadedmetadata'].forEach((e) => el.addEventListener(e, sync));
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => {
      io.disconnect();
      ['timeupdate', 'play', 'pause', 'loadedmetadata'].forEach((e) => el.removeEventListener(e, sync));
    };
  }, []);

  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <div className="pj-hero">
      {src ? (
        <video ref={v} className="pj-hero-video" src={src} muted loop playsInline preload="metadata" />
      ) : (
        <span className="ph-label pj-hero-ph">Video del progetto · 16:9 · 0:20</span>
      )}
      <button type="button" className="pj-osd" onClick={toggle} aria-label={state.playing ? 'Pause video' : 'Play video'} disabled={!src}>
        {state.playing || !src ? <PlayIcon /> : <PauseIcon />}
        <span>{`${state.playing || !src ? 'PLAY' : 'PAUSE'}   ${channel}  ${name.toUpperCase()}   ${timecode(state.time)}`}</span>
      </button>
      <span className="pj-tape" style={{ width: `${(src ? state.progress : 0.35) * 100}%` }} aria-hidden="true" />
    </div>
  );
}
