'use client';

/*
 * Toast (Figma 187:369, Tipo = Cheat / Email copiata / Carrello / Inviato).
 * Bottom left, enters from below in .25s steps(5), stays 2.2 s. One at a time.
 */
import { useEffect, useState } from 'react';

export type ToastKind = 'cheat' | 'email' | 'cart' | 'sent';

const EVENT = 'garpez:toast';

export function toast(kind: ToastKind, label: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { kind, label, id: Date.now() } }));
}

export default function Toaster() {
  const [t, setT] = useState<{ kind: ToastKind; label: string; id: number } | null>(null);
  useEffect(() => {
    let timer = 0;
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail as { kind: ToastKind; label: string; id: number };
      setT(d);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setT(null), 2200);
    };
    window.addEventListener(EVENT, on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <div className="toast-zona" aria-live="polite">
      {t ? (
        <div key={t.id} className="toast t-ui" data-kind={t.kind}>
          <span className="toast-led" aria-hidden="true" />
          {t.label}
        </div>
      ) : null}
    </div>
  );
}
