'use client';

/*
 * Site sound (README §8). Off by default; switched only from the navbar /
 * menu toggle. One AudioContext, created on the first click on the toggle.
 * Every sound is a short square-wave bip: no audio files.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type Sound = {
  on: boolean;
  toggle: () => void;
  /** play the notes one after the other (Hz), each `step` seconds apart */
  bip: (notes: number[], step?: number, length?: number) => void;
};

const KEY = 'garpez-sound';
/** Fired when the master mute changes. `detail.on` is the new state; `detail.quiet` skips OSD. */
export const SOUND_EVENT = 'garpez:sound';
const SOUND_TOGGLE = 'garpez:sound-toggle';
const SoundContext = createContext<Sound>({ on: false, toggle: () => {}, bip: () => {} });

export function readSoundOn() {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

function publish(on: boolean, quiet = false) {
  document.documentElement.dataset.sound = on ? 'on' : 'off';
  window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: { on, quiet } }));
}

export function useSound() {
  return useContext(SoundContext);
}

/* the named sounds of the README table */
export const SFX = {
  openChat: [392, 523],
  newMessage: [880, 1175],
  cheat: [523, 659, 784, 1047],
  sent: [523, 659, 784],
  copy: [880, 1320],
  coin: [988, 1319],
  unknown: [180],
} as const;

export function SoundProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);

  /* the choice is remembered, but audio only starts after a gesture on the page */
  useEffect(() => {
    const stored = readSoundOn();
    onRef.current = stored;
    setOn(stored);
    publish(stored, true);
  }, []);

  const ensure = useCallback(() => {
    if (!ctxRef.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctxRef.current = new AC();
    }
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const toggle = useCallback(() => {
    const next = !onRef.current;
    onRef.current = next;
    setOn(next);
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    if (next) ensure();
    /* sync, still inside the click, so the TV can unmute under a user gesture */
    publish(next);
  }, [ensure]);

  /* the TV's M key asks for the same master mute */
  useEffect(() => {
    const onAsk = () => toggle();
    window.addEventListener(SOUND_TOGGLE, onAsk);
    return () => window.removeEventListener(SOUND_TOGGLE, onAsk);
  }, [toggle]);

  const bip = useCallback(
    (notes: number[], step = 0.07, length = 0.06) => {
      if (!on) return;
      const ac = ensure();
      if (!ac) return;
      const t0 = ac.currentTime;
      notes.forEach((f, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'square';
        o.frequency.value = f;
        const t = t0 + i * step;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.05, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + length);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + length + 0.02);
      });
    },
    [on, ensure],
  );

  return <SoundContext.Provider value={{ on, toggle, bip }}>{children}</SoundContext.Provider>;
}
