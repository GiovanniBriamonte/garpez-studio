'use client';

/*
 * Toasts: one style for every message (sent, email copied, cheats, notify me),
 * laid out like the shadcn toast (title, description, optional action, close) in
 * the site's own type and colours. Bottom left, up to 3 stacked, newest at the
 * bottom; each stays 4 s (paused while the pointer is on the stack).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CODES, foundCount, isActive, turnOff, type CheatResult } from '@/src/site/cheats';
import { Icon } from './icons';

export type ToastKind = 'cheat' | 'email' | 'cart' | 'sent';

type Options = { description?: string; action?: { label: string; onClick: () => void } };
type Item = Options & { kind: ToastKind; title: string; id: number; leaving?: boolean };

const EVENT = 'garpez:toast';
const LIFE = 4000;
const OUT_MS = 200;
const MAX = 3;
let seq = 0;

export function toast(kind: ToastKind, title: string, options: Options = {}) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { kind, title, ...options, id: ++seq } }));
}

/** The toast for a cheat: found / on / off, the count, and Undo for the effects that stay on. */
export function cheatToast(hit: CheatResult) {
  const title = !hit.on ? `Cheat off · ${hit.code}` : hit.isNew ? `Cheat found · ${hit.code}` : `Cheat on · ${hit.code}`;
  const description = hit.all ? `All ${CODES.length} found. Check the TV.` : `${foundCount()} of ${CODES.length} found`;
  const action = hit.on && isActive(hit.code) ? { label: 'Undo', onClick: () => turnOff(hit.code) } : undefined;
  toast('cheat', title.toUpperCase(), { description, action });
}

export default function Toaster() {
  const [items, setItems] = useState<Item[]>([]);
  const timers = useRef(new Map<number, { left: number; started: number; id: number }>());
  const paused = useRef(false);

  const dismiss = useCallback((id: number) => {
    const t = timers.current.get(id);
    if (t) window.clearTimeout(t.id);
    timers.current.delete(id);
    setItems((list) => list.map((i) => (i.id === id ? { ...i, leaving: true } : i)));
    window.setTimeout(() => setItems((list) => list.filter((i) => i.id !== id)), OUT_MS);
  }, []);

  const arm = useCallback(
    (id: number, ms: number) => {
      const t = { left: ms, started: Date.now(), id: 0 };
      if (!paused.current) t.id = window.setTimeout(() => dismiss(id), ms);
      timers.current.set(id, t);
    },
    [dismiss],
  );

  useEffect(() => {
    const on = (e: Event) => {
      const item = (e as CustomEvent).detail as Item;
      setItems((list) => {
        const live = list.filter((i) => !i.leaving);
        /* the oldest leaves when a fourth arrives */
        if (live.length >= MAX) window.setTimeout(() => dismiss(live[0].id));
        return [...list, item];
      });
      arm(item.id, LIFE);
    };
    window.addEventListener(EVENT, on);
    const all = timers.current;
    return () => {
      window.removeEventListener(EVENT, on);
      all.forEach((t) => window.clearTimeout(t.id));
    };
  }, [arm, dismiss]);

  const pause = () => {
    paused.current = true;
    timers.current.forEach((t) => {
      window.clearTimeout(t.id);
      t.left -= Date.now() - t.started;
    });
  };
  const resume = () => {
    paused.current = false;
    timers.current.forEach((t, id) => arm(id, Math.max(t.left, 1200)));
  };

  return (
    <ol className="toast-zona" aria-live="polite" onPointerEnter={pause} onPointerLeave={resume}>
      {items.map((t) => (
        <li key={t.id} className="toast" data-kind={t.kind} data-leaving={t.leaving ? 'true' : undefined}>
          <span className="toast-led" aria-hidden="true" />
          <div className="toast-testo">
            <p className="toast-title">{t.title}</p>
            {t.description ? <p className="toast-desc">{t.description}</p> : null}
          </div>
          {t.action ? (
            <button
              type="button"
              className="toast-azione t-ui"
              onClick={() => {
                t.action?.onClick();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          ) : null}
          <button type="button" className="toast-x" aria-label="Close" onClick={() => dismiss(t.id)}>
            <Icon name="chiudi" />
          </button>
        </li>
      ))}
    </ol>
  );
}
