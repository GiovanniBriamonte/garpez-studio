'use client';

/* Carrello (Figma 277:2635). Everything is sold out, so it is always empty. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useChannelNav } from '@/src/site/nav';
import { SmallButton } from './ui';

export function openCart() {
  window.dispatchEvent(new CustomEvent('garpez:open-cart'));
}

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  /* stays mounted through the exit */
  const [present, setPresent] = useState(false);
  const go = useChannelNav();
  const panel = useRef<HTMLElement | null>(null);
  const velo = useRef<HTMLButtonElement | null>(null);

  if (open && !present) setPresent(true);

  /* in: the panel slides from the edge with a little give, its rows follow one by one,
     the logos land last. Out: the panel slides back out, faster. */
  useLayoutEffect(() => {
    const el = panel.current;
    const bg = velo.current;
    if (!present || !el || !bg) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!open) setPresent(false);
      return;
    }
    const away = `translateX(calc(100% + 24px))`;
    const anims: Animation[] = [];
    if (open) {
      anims.push(bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'backwards' }));
      anims.push(el.animate([{ transform: away }, { transform: 'translateX(-6px)', offset: 0.7 }, { transform: 'none' }], { duration: 520, easing: EASE, fill: 'backwards' }));
      [...el.children].forEach((row, i) =>
        anims.push(
          row.animate([{ opacity: 0, transform: 'translateX(32px)' }, { opacity: 1, transform: 'none' }], {
            duration: 420,
            delay: 120 + i * 50,
            easing: EASE,
            fill: 'backwards',
          }),
        ),
      );
      const logos = el.querySelector('.cart-vuoto img');
      if (logos)
        anims.push(logos.animate([{ transform: 'rotate(-14deg) scale(0.6)', opacity: 0 }, { transform: 'rotate(4deg) scale(1.06)', opacity: 1, offset: 0.6 }, { transform: 'none' }], {
          duration: 520,
          delay: 280,
          easing: 'ease-out',
          fill: 'backwards',
        }));
      return () => anims.forEach((a) => a.cancel());
    }
    const fade = bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
    const out = el.animate([{ transform: 'none' }, { transform: away }], { duration: 260, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' });
    out.onfinish = () => setPresent(false);
    return () => {
      out.onfinish = null;
      out.cancel();
      fade.cancel();
    };
  }, [open, present]);

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener('garpez:open-cart', on);
    return () => window.removeEventListener('garpez:open-cart', on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    (document.querySelector('.cart .g-sbtn') as HTMLElement | null)?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.documentElement.classList.add('cart-open');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('cart-open');
      back?.focus?.();
    };
  }, [open]);

  if (!present) return null;
  return (
    <div className="cart-wrap" inert={!open}>
      <button type="button" className="cart-velo" aria-label="Close the cart" onClick={() => setOpen(false)} ref={velo} />
      <aside className="cart" role="dialog" aria-modal="true" aria-label="Cart" ref={panel}>
        <header className="cart-testa">
          <h2 className="cart-title">Cart (0)</h2>
          <SmallButton after="chiudi" onClick={() => setOpen(false)}>
            Close
          </SmallButton>
        </header>
        <div className="cart-vuoto">
          <img src="/store/logos.svg" alt="" width={96} height={72} />
          <p className="cart-vuoto-titolo">Your cart is empty. Everything is sold out anyway.</p>
          <p className="cart-vuoto-sub">Come back later, or bribe us in the chat.</p>
          <SmallButton
            className="cart-back"
            after={null}
            onClick={() => {
              setOpen(false);
              go('/store');
            }}
          >
            Back to store
          </SmallButton>
        </div>
        <div className="cart-totale">
          <span>Subtotal</span>
          <span className="tag tag--prezzo t-ui">€0</span>
        </div>
        <button type="button" className="cart-checkout t-ui" disabled>
          Checkout
        </button>
        <p className="cart-nota">Shipping from Oslo. Payments by the payment provider, we never see your card.</p>
      </aside>
    </div>
  );
}
