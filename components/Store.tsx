'use client';

/* Store · Figma 190:437 (grid), 190:598 (product), 281:3316 / 281:3494 (mobile). Everything is sold out. */
import { useState } from 'react';
import { PRODUCTS, type Category, type Product } from '@/src/site/store';
import { SFX, useSound } from '@/src/site/sound';
import { ArrowLarge } from './icons';
import { Button, Pill } from './ui';
import WaveLink from './WaveLink';
import { toast } from './Toast';

const CATS: Category[] = ['Apparel', 'Objects', 'Nonsense'];

export function ProductCard({ p }: { p: Product }) {
  return (
    <WaveLink href={`/store/${p.slug}`} className="st-card">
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
  const shown = cat ? PRODUCTS.filter((p) => p.category === cat) : PRODUCTS;
  return (
    <div className="st">
      <div className="st-bar">
        <div className="work-filtri" role="group" aria-label="Filter">
          <Pill tint="blu" active={!cat} led={false} onClick={() => setCat(null)}>
            {`All (${PRODUCTS.length})`}
          </Pill>
          {CATS.map((c) => (
            <Pill key={c} tint="neutro" active={cat === c} led={false} onClick={() => setCat(cat === c ? null : c)}>
              {c}
            </Pill>
          ))}
        </div>
        <p className="st-nota">Everything is sold out. Come back later, or bribe us in the chat.</p>
      </div>
      <div className="st-grid">
        {shown.map((p) => (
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
