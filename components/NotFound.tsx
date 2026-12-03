'use client';

/*
 * 404: "4 0 4" labels, "This page does not exist. Or the ladybug ate it.", Back home.
 * After 1.5 s Andrea writes in the chat (badge on Let's talk). The PIXEL code is
 * hidden here: the pixel "0" unlocks it.
 */
import { useEffect } from 'react';
import { chat } from '@/src/site/chat-store';
import { trigger } from '@/src/site/cheats';
import { Button } from './ui';
import { useWave } from './WaveLink';
import { toast } from './Toast';

export default function NotFoundBody() {
  const wave = useWave();
  useEffect(() => {
    const t = window.setTimeout(
      () =>
        chat.post({
          who: 'andrea',
          text: 'Lost? Happens to us too. Want me to take you home?',
          action: { label: 'Back home', href: '/' },
        }),
      1500,
    );
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section className="nf">
      <h1 className="nf-titolo" aria-label="404" data-load="children">
        <span className="nf-4 nf-4--a" aria-hidden="true">
          4
        </span>
        <button
          type="button"
          className="nf-0"
          aria-label="Zero"
          onClick={() => {
            const r = trigger('PIXEL');
            if (r) toast('cheat', r.on ? 'Cheat activated · PIXEL' : 'Cheat off · PIXEL');
          }}
        >
          <img src="/system/404-zero.png" alt="" width={119} height={173} />
        </button>
        <span className="nf-4 nf-4--b" aria-hidden="true">
          4
        </span>
      </h1>
      <p className="nf-testo" data-load="lines">
        This page does not exist.
        <br />
        Or the ladybug ate it.
      </p>
      <Button color="blu" href="/" onClick={wave('/')} data-load="tiles">
        Back home
      </Button>
    </section>
  );
}
