'use client';

/*
 * Cheat effects that live outside the chat (CODICI-ed-easter-egg.md):
 * - one "CODE ✕" pill per active effect, bottom left (Figma "Effetto attivo")
 * - KONAMI scanlines, PIXEL filter
 * - ARCADE unlocks by entering the TV (dive or Watch TV)
 * - GARPEZ plays the jingle when you navigate back to Home (not on first load), sound on only
 * The look of each mode is in styles/cheats.css.
 */
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Icon } from './icons';
import { toast } from './Toast';
import { chat } from '@/src/site/chat-store';
import { CODES, foundCount, isFound, playJingle, trigger, turnOff, useCheats } from '@/src/site/cheats';
import { useSound } from '@/src/site/sound';

export default function Effects() {
  const { active } = useCheats();
  const { on: soundOn, bip } = useSound();
  const pathname = usePathname();
  const prev = useRef<string | null>(null);

  /* how many pills are stacked (mobile toasts sit above them) */
  useEffect(() => {
    document.documentElement.style.setProperty('--fx-n', String(active.length));
  }, [active.length]);

  /* GARPEZ jingle on arriving home by navigation */
  useEffect(() => {
    const from = prev.current;
    prev.current = pathname;
    if (from !== null && from !== '/' && pathname === '/' && soundOn && active.includes('GARPEZ')) playJingle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* ARCADE: found the first time you step inside the TV */
  useEffect(() => {
    if (pathname !== '/tv' || isFound('ARCADE')) return;
    const t = window.setTimeout(() => {
      const hit = trigger('ARCADE');
      if (!hit) return;
      bip([523, 659, 784, 1047], 0.07, 0.07);
      toast('cheat', 'Cheat found · ARCADE');
      chat.post({
        who: 'andrea',
        text: hit.all
          ? "ARCADE unlocked. That's all 5! There's a secret channel on the TV now."
          : `ARCADE unlocked. ${foundCount()}/${CODES.length}.`,
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, [pathname, bip]);

  return (
    <>
      {active.length ? (
        <div className="fx-pills" role="group" aria-label="Active effects">
          {active.map((c) => (
            <button key={c} type="button" className="fx-pill" onClick={() => turnOff(c)} aria-label={`Turn ${c} off`}>
              <span>{c}</span>
              <span className="fx-pill-x" aria-hidden="true">
                ✕
              </span>
              <Icon name="chiudi" className="fx-pill-icon" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="fx-scan" aria-hidden="true" />
      {/* PIXEL: low-resolution images and video, 10px blocks */}
      <svg className="fx-defs" aria-hidden="true" width="0" height="0" focusable="false">
        <filter id="fx-pixel" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feFlood x="4" y="4" width="2" height="2" />
          <feComposite width="10" height="10" />
          <feTile result="grid" />
          <feComposite in="SourceGraphic" in2="grid" operator="in" />
          <feMorphology operator="dilate" radius="5" />
        </filter>
      </svg>
    </>
  );
}
