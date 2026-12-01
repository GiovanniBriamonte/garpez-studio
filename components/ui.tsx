/*
 * UI primitives, 1:1 with the Figma components:
 *   Pill            (221:1076)  square, values / sections / filters
 *   SmallButton     (311:5059)  "Bottone piccolo", round, actions with a 12px icon
 *   Button          (187:355)   "Bottone", the big one (Grande 52px / Sm 35px)
 * Colours live in styles/components.css, keyed by data attributes.
 */
import type { MouseEvent, ReactNode } from 'react';
import { ArrowLarge, ArrowSmall, Icon, type IconName } from './icons';

export type Tint = 'blu' | 'verde' | 'giallo' | 'arancio' | 'magenta' | 'viola' | 'rosso' | 'neutro';

/* what the three primitives accept: a link (href), a button (onClick / type) or a plain label */
export type HostProps = {
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  id?: string;
  title?: string;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
  'aria-disabled'?: boolean;
  'aria-current'?: 'page' | 'true';
  'aria-controls'?: string;
  'aria-expanded'?: boolean;
};

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

/* renders <a> when href is given, <button> when onClick or type, <span> otherwise */
function Host({ data, children, href, onClick, type, ...rest }: HostProps & { data: Record<string, string>; children: ReactNode }) {
  const attrs = Object.fromEntries(Object.entries(data).map(([k, v]) => [`data-${k}`, v]));
  if (href !== undefined)
    return (
      <a href={href} onClick={onClick} {...attrs} {...rest}>
        {children}
      </a>
    );
  if (onClick || type)
    return (
      <button type={type ?? 'button'} onClick={onClick} {...attrs} {...rest}>
        {children}
      </button>
    );
  const { className } = rest;
  return (
    <span className={className} {...attrs}>
      {children}
    </span>
  );
}

/* ── Pill: square. LED only when the pill is active (Stile = Pieno). ── */
export function Pill({
  tint = 'neutro',
  active = false,
  led = active,
  children,
  className,
  ...rest
}: HostProps & {
  tint?: Tint;
  /** Stile: Pieno when true, Tinta when false */
  active?: boolean;
  /** the 8px square; shows only on an active pill (Canoni) */
  led?: boolean;
  children: ReactNode;
}) {
  return (
    <Host
      className={cx('g-pill t-ui', className)}
      data={{ tint, stile: active ? 'pieno' : 'tinta' }}
      aria-pressed={rest.onClick ? active : undefined}
      {...rest}
    >
      {active && led ? <span className="g-pill-led" aria-hidden="true" /> : null}
      <span className="g-pill-label">{children}</span>
    </Host>
  );
}

/* ── Bottone piccolo: round, label + 12px pixel icon(s). ── */
export function SmallButton({
  tint = 'neutro',
  filled = false,
  before,
  after = 'freccia-destra',
  children,
  className,
  ...rest
}: HostProps & {
  tint?: Tint;
  /** Stile: Pieno */
  filled?: boolean;
  before?: IconName | null;
  after?: IconName | null;
  /** omit for an icon-only button (then give it an aria-label) */
  children?: ReactNode;
}) {
  return (
    <Host
      className={cx('g-sbtn t-ui', !children && 'g-sbtn--icon', className)}
      data={{ tint, stile: filled ? 'pieno' : 'tinta' }}
      {...rest}
    >
      {before ? <Icon name={before} className="g-sbtn-icon" /> : null}
      {children ? <span className="g-sbtn-label">{children}</span> : null}
      {after ? <Icon name={after} className="g-sbtn-icon" /> : null}
    </Host>
  );
}

/* ── Bottone: big. Round by default; square only for Send it, Notify me, Checkout. ── */
export function Button({
  color = 'giallo',
  shape = 'tonda',
  size = 'grande',
  arrow = true,
  children,
  className,
  ...rest
}: HostProps & {
  color?: 'giallo' | 'blu' | 'grigio';
  shape?: 'tonda' | 'quadrata';
  size?: 'grande' | 'sm';
  arrow?: boolean;
  children: ReactNode;
}) {
  return (
    <Host
      className={cx('g-btn t-ui', className)}
      data={{ colore: color, forma: shape, taglia: size }}
      {...rest}
    >
      <span className="g-btn-label">{children}</span>
      {arrow ? size === 'sm' ? <ArrowSmall className="g-btn-arrow" /> : <ArrowLarge className="g-btn-arrow" /> : null}
    </Host>
  );
}
