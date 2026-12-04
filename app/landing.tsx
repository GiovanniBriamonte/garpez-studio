'use client';

/*
 * Landing (Figma 97:2045 desktop, 116:2136 mobile).
 * The TV is the 3D set (src/landing/tv-stage.js): a click dives into /tv.
 * The blue bar under it is the TV's playback strip and really drives the video:
 * tap = play/pause, the squares follow the video, the timecode is the video's.
 * Cookies: desktop in the hero (video plays under it); mobile inside the TV
 * screen (video waits for the answer).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { mountLandingTv } from '../src/landing/tv-stage';
import { createAudio } from '../src/audio';
import { useChannelNav } from '../src/site/nav';
import { readSoundOn, SOUND_EVENT } from '../src/site/sound';
import { useConsent } from '../src/site/consent';
import { EMAIL, INSTAGRAM_URL, LINKEDIN_URL } from '../src/site/links';
import CookieBanner from '../components/CookieBanner';
import HomeReveal from '../components/HomeReveal';
import TalkButton from '../components/TalkButton';
import { chat } from '../src/site/chat-store';
import { ArrowNE, Ladybug, PauseIcon, PlayIcon } from '../components/icons';

/* the reel on the hero TV */
const REEL = '/tv/01-rai.mp4';
/* phones and tablets: the same reel at 640×480 / 30 fps (0.8 MB instead of 1.9; SSIM 0.996),
   plenty for a screen ~175px wide. Recipe in docs/HANDOFF.md. */
const REEL_MOBILE = '/assets/landing/reel-mobile.mp4';
/* length of the push into the screen */
const DIVE_MS = 1150;
const MOBILE = '(max-width: 1199px)';

function timecode(seconds: number) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/* One cell per glyph. Geist Pixel Square is proportional, so a bare string
   changes width as the digits change and the whole bar recenters. */
function Timecode({ seconds }: { seconds: number }) {
  return (
    <span className="osd-time">
      <span className="osd-time-value">
        {[...timecode(seconds)].map((ch, i) => (
          <span key={i} className={ch >= '0' && ch <= '9' ? 'osd-fig' : undefined}>
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}

/* ───────── unique visits ───────── */
function VisitCounter({ className }: { className?: string }) {
  const consent = useConsent();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    const counted = (() => {
      try {
        return localStorage.getItem('garpez-counted') === '1';
      } catch {
        return true;
      }
    })();
    const method = consent === 'ok' && !counted ? 'POST' : 'GET';
    if (consent === 'pending') return;
    fetch('/api/visits', { method, cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { count: number | null }) => {
        if (!alive) return;
        setCount(d.count);
        if (method === 'POST' && d.count !== null) {
          try {
            localStorage.setItem('garpez-counted', '1');
          } catch {
            /* ignore */
          }
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [consent]);

  if (count === null) return null;
  return (
    <span className={`visits ${className ?? ''}`}>
      <span className="visits-label">Unique visits</span>
      <span className="visits-num">{String(count).padStart(7, '0')}</span>
    </span>
  );
}

/* ───────── the playback strip ───────── */
function PlaybackBar({
  playing,
  progress,
  time,
  onToggle,
}: {
  playing: boolean;
  progress: number;
  time: number;
  onToggle: () => void;
}) {
  const squares = (n: number) => {
    const lit = Math.min(n, Math.ceil(progress * n));
    return Array.from({ length: n }, (_, i) => <i key={i} className={i < lit ? 'on' : undefined} />);
  };
  return (
    <button type="button" className="osd" onClick={onToggle} aria-label={playing ? 'Pause video' : 'Play video'}>
      <span className="osd-play">
        {playing ? <PlayIcon /> : <PauseIcon />}
        <span className="osd-state">
          <span>{playing ? 'PLAY' : 'PAUSE'}</span>
        </span>
      </span>
      <span className="osd-tape osd-tape--desk" aria-hidden="true">
        {squares(24)}
      </span>
      <span className="osd-tape osd-tape--mob" aria-hidden="true">
        {squares(10)}
      </span>
      <span className="osd-ch">{'CH 01  GARPEZ.TV'}</span>
      <Timecode seconds={time} />
    </button>
  );
}

export default function Landing() {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const busy = useRef(false);
  const go = useChannelNav();
  const goRef = useRef(go);
  const router = useRouter();
  const consent = useConsent();

  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState(0);
  /* the visitor paused it: don't restart it on our own */
  const userPaused = useRef(false);
  const inView = useRef(true);

  useEffect(() => {
    goRef.current = go;
  }, [go]);

  /* the floating Let's talk button moves for the landing (see shell.css) */
  useEffect(() => {
    document.documentElement.dataset.page = 'home';
    return () => {
      delete document.documentElement.dataset.page;
    };
  }, []);

  /* ── video state → bar ── */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const sync = () => {
      setTime(v.currentTime);
      setProgress(v.duration ? v.currentTime / v.duration : 0);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener('timeupdate', sync);
    v.addEventListener('seeked', sync);
    v.addEventListener('loadedmetadata', sync);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    return () => {
      v.removeEventListener('timeupdate', sync);
      v.removeEventListener('seeked', sync);
      v.removeEventListener('loadedmetadata', sync);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
    };
  }, []);

  /* ── autoplay: desktop at once; mobile after the cookie answer; never with reduced motion ── */
  const mayAutoplay = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (document.documentElement.classList.contains('rv')) return false;
    if (userPaused.current || !inView.current) return false;
    if (window.matchMedia(MOBILE).matches) return consent === 'ok' || consent === 'no';
    return consent !== 'pending';
  }, [consent]);

  useEffect(() => {
    const v = videoRef.current;
    if (v && mayAutoplay()) v.play().catch(() => {});
  }, [mayAutoplay]);

  /* the navbar sound button is the master mute, including this reel */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const apply = (on: boolean) => {
      if (!on) {
        v.muted = true;
        return;
      }
      v.muted = false;
      const pr = v.play();
      if (pr) pr.catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    };
    const onSound = (e: Event) => apply(Boolean((e as CustomEvent<{ on?: boolean }>).detail?.on));
    apply(readSoundOn());
    window.addEventListener(SOUND_EVENT, onSound);
    return () => window.removeEventListener(SOUND_EVENT, onSound);
  }, []);

  /* ── out of view = paused (and shown as paused) ── */
  useEffect(() => {
    const stage = stageRef.current;
    const v = videoRef.current;
    if (!stage || !v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting;
        if (!entry.isIntersecting) v.pause();
        else if (mayAutoplay()) v.play().catch(() => {});
      },
      { threshold: 0.25 },
    );
    io.observe(stage);
    return () => io.disconnect();
  }, [mayAutoplay]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  /* ── the 3D set and the dive ── */
  useEffect(() => {
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!stage || !video) return;
    busy.current = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    router.prefetch('/tv');
    const sound = createAudio(() => !readSoundOn());
    let alive = true;

    const enter = async () => {
      if (busy.current) return;
      busy.current = true;
      if (reduce) {
        goRef.current('/tv');
        return;
      }
      document.body.classList.add('is-diving');
      sound.sfx.click();
      window.setTimeout(() => alive && sound.sfx.static(DIVE_MS - 200), 140);
      const ok = await tv.dive(DIVE_MS);
      if (!alive) return;
      /* the viewport is already full of static: the Shell takes over at full cover */
      goRef.current('/tv', { from: ok ? 'dive' : undefined });
    };

    const tv = mountLandingTv(stage, { reduce, onActivate: enter, video, framing: 'tight' });
    return () => {
      alive = false;
      tv.destroy();
      sound.close();
      document.body.classList.remove('is-diving');
      busy.current = false;
    };
  }, [router]);

  const follow = (event: MouseEvent<HTMLAnchorElement>, href: string, channel?: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    go(href, channel ? { channel } : undefined);
  };

  const askCookies = consent === null;

  return (
    <section className="home" aria-label="Garpez">
      {/* mobile: showreel strip */}
      <a className="home-reel home-reel--mob" href="/tv" onClick={(e) => follow(e, '/tv', 'SHOWREEL')}>
        <Ladybug className="home-reel-bug" aria-hidden="true" />
        <span className="home-reel-label">Showreel 2026</span>
        <ArrowNE className="home-reel-arrow" />
      </a>

      <p className="home-about">
        Garpez is a branding studio
        <br />
        run by two people, Gio &amp; Andrea.
        <br />
        Say hi to: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <br />
        Find us on:{' '}
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener">
          Instagram
        </a>
        ,{' '}
        <a href={LINKEDIN_URL} target="_blank" rel="noopener">
          LinkedIn
        </a>
      </p>

      {/* desktop: pitch deck card, opens the chat on the deck request (email, a line, sent to us) */}
      <button type="button" className="home-deck" onClick={() => chat.deck()}>
        <span className="home-deck-title">Pitch Deck</span>
        <span className="home-deck-sub">Ask for download</span>
      </button>

      {/* desktop: left column, cookie banner on top, showreel card at the bottom */}
      <div className="home-col">
        {askCookies ? <CookieBanner className="cookie--desk" /> : null}
        <a className="home-card" href="/tv" onClick={(e) => follow(e, '/tv', 'SHOWREEL')}>
          <span className="home-card-row">
            <span>Showreel 2026</span>
            <span className="home-card-dur">1:04</span>
          </span>
          <Ladybug className="home-card-bug" aria-hidden="true" />
          <span className="home-card-row">
            <span>Watch it on TV</span>
            <ArrowNE />
          </span>
        </a>
      </div>

      {/* mobile: counter + Let's talk above the TV */}
      <div className="home-row">
        <VisitCounter className="visits--mob" />
        <TalkButton className="talk--inline" />
      </div>

      <div className="home-tv">
        <VisitCounter className="visits--desk" />
        <div ref={stageRef} className="home-stage" role="link" tabIndex={0} aria-label="Enter garpez.tv" />
        {askCookies ? <CookieBanner className="cookie--tv" /> : null}
      </div>

      <video
        ref={videoRef}
        className="home-video"
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      >
        {/* desktop first: a browser that ignores media on <source> keeps today's file */}
        <source src={REEL} type="video/mp4" media="(min-width: 1200px)" />
        <source src={REEL_MOBILE} type="video/mp4" />
      </video>

      <PlaybackBar playing={playing} progress={progress} time={time} onToggle={toggle} />
      <HomeReveal videoRef={videoRef} />
    </section>
  );
}
