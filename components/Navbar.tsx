'use client';

/*
 * Navbar (Figma 213:959, variants Pagina = Home/Store/Projects/Info),
 * Navbar · mobile (276:2602, Stato = Chiuso/Aperto) and
 * Menu · aperto · Mobile (277:2768).
 * Desktop ≥ 1200px; below that (tablet included) the mobile navbar + menu.
 */
import { useEffect, useRef, useState } from 'react';
import { CODES, useCheats } from '@/src/site/cheats';
import type { MouseEvent } from 'react';
import { usePathname } from 'next/navigation';
import { useChannelNav } from '@/src/site/nav';
import { useSound } from '@/src/site/sound';
import { chat } from '@/src/site/chat-store';
import { Logo, SoundIcon } from './icons';
import { SmallButton } from './ui';
import { EMAIL, INSTAGRAM_URL, LINKEDIN_URL } from '@/src/site/links';

const PAGES = [
  { key: 'store', label: 'Store', href: '/store' },
  { key: 'projects', label: 'Projects', href: '/work' },
  { key: 'info', label: 'Info', href: '/info' },
] as const;

type PageKey = (typeof PAGES)[number]['key'] | 'home' | 'tv' | null;

function pageOf(path: string): PageKey {
  if (path === '/') return 'home';
  if (path.startsWith('/store')) return 'store';
  if (path.startsWith('/work')) return 'projects';
  if (path.startsWith('/info')) return 'info';
  if (path.startsWith('/tv')) return 'tv';
  return null;
}

function osloTime(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Oslo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

/* "Oslo 16:35", ticks on the minute */
export function OsloClock({ className }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setTime(osloTime(now));
      const wait = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;
      timer = window.setTimeout(arm, Math.max(wait, 1000));
    };
    arm();
    const onVisible = () => {
      if (document.visibilityState === 'visible') arm();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return (
    <span className={className} suppressHydrationWarning>
      Oslo {time ?? '--:--'}
    </span>
  );
}

/* the chat lives in the shell; anything can open it */
export function openChat() {
  chat.open();
}

function useFollow() {
  const go = useChannelNav();
  return (event: MouseEvent<HTMLAnchorElement>, href: string, after?: () => void) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    after?.();
    go(href);
  };
}

function SoundButton({ className }: { className?: string }) {
  const { on, toggle } = useSound();
  return (
    <button
      type="button"
      className={`nav-sound ${className ?? ''}`}
      aria-pressed={on}
      aria-label={on ? 'Sound on' : 'Sound off'}
      data-on={on ? 'true' : 'false'}
      onClick={toggle}
    >
      <SoundIcon on={on} />
    </button>
  );
}

export default function Navbar({ cartCount = 0 }: { cartCount?: number }) {
  const pathname = usePathname();
  const page = pageOf(pathname);
  const follow = useFollow();
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  /* close the menu on navigation */
  useEffect(() => setMenu(false), [pathname]);

  return (
    <>
      {/* ───── desktop ───── */}
      <header className="nav nav--desk">
        <div className="nav-row">
          <a className="nav-logo" href="/" aria-label="Garpez, home" onClick={(e) => follow(e, '/')}>
            <Logo />
          </a>
          <CheatCounter />
          <nav className="nav-voci" aria-label="Pages">
            {PAGES.map((p) => (
              <a
                key={p.key}
                className="nav-voce t-ui"
                href={p.href}
                aria-current={page === p.key ? 'page' : undefined}
                onClick={(e) => follow(e, p.href)}
              >
                {p.label}
              </a>
            ))}
          </nav>
          <div className="nav-destra">
            <a className="nav-box nav-onair t-ui" href="/tv" onClick={(e) => follow(e, '/tv')}>
              <span className="nav-led nav-led--rosso" aria-hidden="true" />
              <span>On air</span>
              <OsloClock className="nav-oslo" />
            </a>
            {page === 'store' ? (
              <button type="button" className="nav-box nav-cart t-ui" onClick={() => window.dispatchEvent(new CustomEvent('garpez:open-cart'))}>
                <span className="nav-led nav-led--blu" aria-hidden="true" />
                <span>Cart ({cartCount})</span>
              </button>
            ) : null}
            <SoundButton />
          </div>
        </div>
      </header>

      {/* ───── mobile + tablet ───── */}
      <header className="nav nav--mob">
        <a className="nav-logo" href="/" aria-label="Garpez, home" onClick={(e) => follow(e, '/')}>
          <Logo />
        </a>
        <button
          ref={menuButton}
          type="button"
          className="nav-box nav-menu"
          aria-expanded={menu}
          aria-controls="mobile-menu"
          onClick={() => setMenu(true)}
        >
          Menu
        </button>
        <SoundButton />
      </header>

      {menu ? (
        <MobileMenu
          page={page}
          onClose={() => {
            setMenu(false);
            menuButton.current?.focus();
          }}
        />
      ) : null}
    </>
  );
}

const MENU = [
  { key: 'store', label: 'Store', href: '/store' },
  { key: 'projects', label: 'Projects', href: '/work' },
  { key: 'info', label: 'Info', href: '/info' },
  { key: 'tv', label: 'Watch TV', href: '/tv' },
  { key: 'talk', label: "Let's talk", href: null },
] as const;

function MobileMenu({ page, onClose }: { page: PageKey; onClose: () => void }) {
  const follow = useFollow();
  const { on, toggle } = useSound();
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    const html = document.documentElement;
    html.classList.add('menu-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      html.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div id="mobile-menu" className="menu on-blu" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="nav nav--mob nav--open">
        <a className="nav-logo" href="/" aria-label="Garpez, home" onClick={(e) => follow(e, '/', onClose)}>
          <Logo />
        </a>
        <button ref={close} type="button" className="nav-box nav-menu" aria-expanded="true" onClick={onClose}>
          Close
        </button>
        <SoundButton />
      </div>

      <ol className="menu-voci">
        {MENU.map((item, i) => {
          const current = item.key === page;
          const inner = (
            <>
              <span className="menu-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="menu-label">{item.label}</span>
              {current ? <span className="menu-led" aria-hidden="true" /> : null}
            </>
          );
          return (
            <li key={item.key} style={{ animationDelay: `${i * 40}ms` }}>
              {item.href ? (
                <a
                  className="menu-voce"
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  onClick={(e) => follow(e, item.href, onClose)}
                >
                  {inner}
                </a>
              ) : (
                <button
                  type="button"
                  className="menu-voce"
                  onClick={() => {
                    onClose();
                    openChat();
                  }}
                >
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ol>

      <div className="menu-fondo">
        <a className="menu-onair" href="/tv" onClick={(e) => follow(e, '/tv', onClose)}>
          <span className="nav-led nav-led--rosso" aria-hidden="true" />
          <span className="t-ui">On air</span>
          <OsloClock className="menu-oslo" />
        </a>
        <a className="menu-mail" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <div className="menu-social">
          <SmallButton href={INSTAGRAM_URL} target="_blank" rel="noopener" after="esterno">
            Instagram
          </SmallButton>
          <SmallButton href={LINKEDIN_URL} target="_blank" rel="noopener" after="esterno">
            LinkedIn
          </SmallButton>
          <SmallButton tint="giallo" after={null} onClick={toggle} aria-pressed={on}>
            {on ? 'Sound on' : 'Sound off'}
          </SmallButton>
        </div>
      </div>
    </div>
  );
}

/* KONAMI mode only (Figma "Navbar cheat counter"): CHEATS n/5 next to the logo */
function CheatCounter() {
  const { found } = useCheats();
  return (
    <span className="nav-cheats" aria-hidden="true">
      {`Cheats ${found.length}/${CODES.length}`}
    </span>
  );
}
