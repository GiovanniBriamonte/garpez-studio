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
const SoundContext = createContext<Sound>({ on: false, toggle: () => {}, bip: () => {} });

export function useSound() {
  return useContext(SoundContext);
}

/* the named sounds of the README table */
export const SFX = {
  openChat: [392, 523],
  newMessage: [880, 1175],
  cheat: [523, 659, 784, 1047],
  sent: [523, 659, 784],
  footerNotes: [523, 587, 659, 698, 784, 880],
  copy: [880, 1320],
  coin: [988, 1319],
  unknown: [180],
} as const;

export function SoundProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  /* the choice is remembered, but audio only starts after a gesture on the page */
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === 'on') setOn(true);
    } catch {
      /* storage blocked: stay off */
    }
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
    setOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(KEY, next ? 'on' : 'off');
      } catch {
        /* ignore */
      }
      if (next) ensure();
      return next;
    });
  }, [ensure]);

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
