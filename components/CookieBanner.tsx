'use client';

/* Cookie banner (Figma 187:371): dark card, OK / No thanks. */
import { setConsent } from '@/src/site/consent';
import { SmallButton } from './ui';

export default function CookieBanner({ className }: { className?: string }) {
  return (
    <section className={`cookie ${className ?? ''}`} aria-label="Cookies">
      <h2 className="cookie-title">Cookies?</h2>
      <p className="cookie-text">We count visits to see what you like. No ads, no tracking across sites. Your call.</p>
      <div className="cookie-azioni">
        <SmallButton tint="verde" after={null} onClick={() => setConsent('ok')}>
          OK
        </SmallButton>
        <SmallButton className="cookie-no" after={null} onClick={() => setConsent('no')}>
          No thanks
        </SmallButton>
      </div>
    </section>
  );
}
