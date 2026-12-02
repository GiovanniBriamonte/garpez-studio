'use client';

/* Store · Figma 190:437 (grid), 190:598 (product), 281:3316 / 281:3494 (mobile). Everything is sold out. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { PRODUCTS, type Category, type Product } from '@/src/site/store';
import { SFX, useSound } from '@/src/site/sound';
import { ArrowLarge } from './icons';
import { Button, Pill } from './ui';
import WaveLink from './WaveLink';
import { toast } from './Toast';

const CATS: Category[] = ['Apparel', 'Objects', 'Nonsense'];

/* per-group hop: gap between pieces, distance. See components/Reveal.tsx. */
const rise = (step: string, y = '16px'): CSSProperties => ({ '--reveal-step': step, '--reveal-y': y } as CSSProperties);

/* Soft filter motion. Scale stays tiny and grows downward, so the cards never reach the filters. */
const POP_OUT = 180;
const POP_IN = 320;
const POP_MOVE = 340;
const STAGGER = 16;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function gridCards(grid: HTMLElement) {
  return [...grid.querySelectorAll<HTMLElement>(':scope > .st-card')];
}

/* after the pop is cancelled, keep the card painted over the scroll-reveal hide */
function holdCard(el: HTMLElement) {
  el.animate([{ opacity: 1, transform: 'translateY(0px)' }], { duration: 1, fill: 'forwards', id: 'reveal-hold' });
}

function releaseMotion(grid: HTMLElement) {
  grid.style.height = '';
  grid.style.overflow = '';
  grid.style.pointerEvents = '';
  grid.getAnimations().forEach((a) => a.cancel());
  gridCards(grid).forEach((el) => {
    el.getAnimations().forEach((a) => a.cancel());
    el.style.zIndex = '';
    el.style.transformOrigin = '';
    holdCard(el);
  });
}

function arm(el: HTMLElement) {
  el.style.zIndex = '1';
  el.style.transformOrigin = 'center top';
}

function popOut(el: HTMLElement, delay: number) {
  arm(el);
  return el.animate(
    [
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(0.98)', opacity: 0 },
    ],
    { duration: POP_OUT, delay, easing: EASE, fill: 'forwards' },
  ).finished;
}

function popIn(el: HTMLElement, delay: number) {
  arm(el);
  return el.animate(
    [
      { transform: 'scale(0.98)', opacity: 0 },
      { transform: 'scale(1.015)', opacity: 1, offset: 0.72 },
      { transform: 'scale(1)', opacity: 1 },
    ],
    { duration: POP_IN, delay, easing: EASE, fill: 'both' },
  );
}

export function ProductCard({ p }: { p: Product }) {
  return (
    <WaveLink href={`/store/${p.slug}`} className="st-card" data-slug={p.slug}>
      <span className="st-foto">
        <img src={p.icon} alt="" width={p.size[0]} height={p.size[1]} style={{ ['--w' as string]: `${p.size[0]}px` }} />
        <span className="tag tag--sold t-ui">Sold out</span>
      </span>
      <span className="st-nome">
        <span>{p.name}</span>
        <span className="tag tag--prezzo t-ui">{p.price}</span>
      </span>
    </WaveLink>
  );
}

export function StoreGrid() {
  const [cat, setCat] = useState<Category | null>(null);
  const [shown, setShown] = useState<Category | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const incoming = useRef(false);
  const fromHeight = useRef(0);
  const fromSlots = useRef(new Map<string, { x: number; y: number }>());
  const products = shown ? PRODUCTS.filter((p) => p.category === shown) : PRODUCTS;

  useEffect(() => () => {
    run.current += 1;
  }, []);

  function select(next: Category | null) {
    if (next === cat && next === shown) return;
    setCat(next);
    const id = ++run.current;
    const grid = gridRef.current;
    if (!grid || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (grid) releaseMotion(grid);
      setShown(next);
      return;
    }

    releaseMotion(grid);
    grid.style.pointerEvents = 'none';
    const keep = new Set((next ? PRODUCTS.filter((p) => p.category === next) : PRODUCTS).map((p) => p.slug));
    const origin = grid.getBoundingClientRect();
    const stay = new Map<string, { x: number; y: number }>();
    const leavers: HTMLElement[] = [];
    gridCards(grid).forEach((el) => {
      const slug = el.dataset.slug || '';
      const box = el.getBoundingClientRect();
      if (keep.has(slug)) stay.set(slug, { x: box.left - origin.left, y: box.top - origin.top });
      else leavers.push(el);
    });
    fromSlots.current = stay;

    Promise.all(leavers.map((el, i) => popOut(el, i * 12)))
      .then(() => {
        if (run.current !== id) return;
        fromHeight.current = grid.offsetHeight;
        incoming.current = true;
        setShown(next);
      })
      .catch(() => {});
  }

  useLayoutEffect(() => {
    if (!incoming.current) return;
    incoming.current = false;
    const grid = gridRef.current;
    if (!grid) return;
    const id = run.current;
    const from = fromHeight.current;
    const slots = fromSlots.current;
    fromHeight.current = 0;
    fromSlots.current = new Map();
    const to = grid.offsetHeight;
    let end = 0;

    if (from > 0 && Math.abs(from - to) > 1) {
      grid.style.overflow = 'hidden';
      grid.style.height = `${from}px`;
    }

    const cards = gridCards(grid);
    const origin = grid.getBoundingClientRect();

    cards.forEach((el, i) => {
      const slug = el.dataset.slug || '';
      const prev = slots.get(slug);
      if (!prev) {
        popIn(el, i * STAGGER);
        end = Math.max(end, i * STAGGER + POP_IN);
        return;
      }
      const box = el.getBoundingClientRect();
      const dx = prev.x - (box.left - origin.left);
      const dy = prev.y - (box.top - origin.top);
      el.style.zIndex = '2';
      el.style.transformOrigin = 'center top';
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'translate(0px, 0px)' },
        ],
        { duration: POP_MOVE, easing: EASE, fill: 'both' },
      );
      end = Math.max(end, POP_MOVE);
    });

    const span = Math.max(end, 1);
    if (from > 0 && Math.abs(from - to) > 1) {
      grid.animate([{ height: `${from}px` }, { height: `${to}px` }], {
        duration: span,
        easing: EASE,
        fill: 'forwards',
      });
    }

    window.setTimeout(() => {
      if (run.current !== id) return;
      releaseMotion(grid);
    }, span + 40);
  }, [shown]);

  return (
    <div className="st">
      <div className="st-bar" data-reveal="children" style={rise('100ms')}>
        <div className="work-filtri" role="group" aria-label="Filter">
          <Pill tint="blu" active={!cat} led={false} onClick={() => select(null)}>
            {`All (${PRODUCTS.length})`}
          </Pill>
          {CATS.map((c) => (
            <Pill key={c} tint="neutro" active={cat === c} led={false} onClick={() => select(cat === c ? null : c)}>
              {c}
            </Pill>
          ))}
        </div>
        <p className="st-nota">Everything is sold out. Come back later, or bribe us in the chat.</p>
      </div>
      <div className="st-grid" ref={gridRef} data-reveal="children" style={rise('80ms', '20px')}>
        {products.map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>
    </div>
  );
}

const ACCORDION: [string, string][] = [
  ['Washing instructions', 'Cold water, by hand, with respect. Do not tumble dry, do not tell Andrea.'],
  ['Shipping & returns', 'Ships from Oslo when it is back in stock. Returns within 14 days, unworn (please).'],
  ['Support', 'Write to ciao@garpez.studio or open the chat. We answer within two days.'],
];

export function ProductDetail({ p }: { p: Product }) {
  const { bip } = useSound();
  const [open, setOpen] = useState<number | null>(null);
  const others = PRODUCTS.filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <div className="pd">
      <WaveLink href="/store" className="g-btn t-ui pd-back" data-colore="grigio" data-forma="tonda" data-taglia="grande">
        <ArrowLarge className="g-btn-arrow pd-back-arrow" />
        <span className="g-btn-label">Store</span>
      </WaveLink>

      <div className="pd-main">
        <div className="pd-foto">
          <img src={p.icon} alt="" width={p.size[0] * 2} height={p.size[1] * 2} />
        </div>
        <div className="pd-det">
          <div className="pd-titolo">
            <span className="tag tag--sold t-ui">Sold out</span>
            <h1>{p.name}</h1>
            <span className="tag tag--prezzo pd-prezzo">{p.price}</span>
          </div>
          <p className="pd-k">Product detail</p>
          <p className="pd-desc">{p.description}</p>
          {p.sizes ? (
            <div className="pd-size">
              <span className="pd-size-k">Sizes</span>
              <span className="pd-opzioni">
                {p.sizes.map((s) => (
                  <span key={s.label} className={`tag tag--opzione t-ui ${s.state === 'scelta' ? 'is-scelta' : 'is-esaurita'}`}>
                    {s.label}
                  </span>
                ))}
              </span>
            </div>
          ) : null}
          <button type="button" className="pd-soldout t-ui" disabled>
            Sold out
          </button>
          <Button
            color="blu"
            shape="quadrata"
            onClick={() => {
              bip([...SFX.coin]);
              toast('cheat', "You're on the list");
            }}
          >
            Notify me when it&rsquo;s back
          </Button>
          <p className="pd-restock">{p.restock}</p>
          <div className="pd-acc">
            {ACCORDION.map(([k, v], i) => (
              <div key={k} className="pd-acc-riga" data-open={open === i ? 'true' : 'false'}>
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                  <span>{k}</span>
                  <span className="pd-acc-segno" aria-hidden="true">
                    {open === i ? '−' : '+'}
                  </span>
                </button>
                <div className="pd-acc-corpo">
                  <p>{v}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="pd-altri" aria-label="You might also like">
        <h2>You might also like</h2>
        <div className="st-grid st-grid--row">
          {others.map((x) => (
            <ProductCard key={x.slug} p={x} />
          ))}
        </div>
      </section>
    </div>
  );
}
