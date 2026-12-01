'use client';

/* Carrello (Figma 277:2635). Everything is sold out, so it is always empty. */
import { useEffect, useRef, useState } from 'react';
import { useChannelNav } from '@/src/site/nav';
import { SmallButton } from './ui';

export function openCart() {
  window.dispatchEvent(new CustomEvent('garpez:open-cart'));
}

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const go = useChannelNav();
  const close = useRef<HTMLElement | null>(null);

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

  if (!open) return null;
  return (
    <div className="cart-wrap">
      <button type="button" className="cart-velo" aria-label="Close the cart" onClick={() => setOpen(false)} />
      <aside className="cart" role="dialog" aria-modal="true" aria-label="Cart" ref={close}>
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
