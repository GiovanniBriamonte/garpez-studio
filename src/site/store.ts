/*
 * Store: fake products, all sold out (decided). Names, prices and icons from Figma.
 */
export type Category = 'Apparel' | 'Objects' | 'Nonsense';

export type Product = {
  slug: string;
  name: string;
  price: string;
  category: Category;
  icon: string;
  /* icon size in the 626px card (Figma) */
  size: [number, number];
  description: string;
  restock: string;
  sizes?: { label: string; state: 'esaurita' | 'scelta' }[];
};

export const PRODUCTS: Product[] = [
  {
    slug: 'andreas-lucky-underwear',
    name: "Andrea's Lucky Underwear",
    price: '€69',
    category: 'Apparel',
    icon: '/store/underwear.svg',
    size: [192, 132],
    description:
      "Worn by Andrea to every pitch since 2024. We won most of them. Correlation is not causation, but we're not taking any chances. Hand-washed, probably. One pair only, and he wants them back.",
    restock: 'Restock: when Andrea finds another lucky pair.',
    sizes: [
      { label: 'S', state: 'esaurita' },
      { label: 'M', state: 'esaurita' },
      { label: 'L', state: 'esaurita' },
      { label: "Andrea's", state: 'scelta' },
    ],
  },
  {
    slug: 'rejected-logos',
    name: '40GB of Rejected Logos',
    price: '€100',
    category: 'Nonsense',
    icon: '/store/logos.svg',
    size: [192, 144],
    description: 'Every logo a client said no to, in one folder. Yes, we kept the one you liked. It’s probably called final_final_3.',
    restock: 'Restock: after the next round of feedback.',
  },
  {
    slug: 'ladybug-plush',
    name: 'The Ladybug, Plush',
    price: '€29',
    category: 'Objects',
    icon: '/store/ladybug.svg',
    size: [144, 144],
    description: 'The ladybug from our 404 page, stuffed and stitched. Soft enough to sleep with. Still eats missing pages.',
    restock: 'Restock: when she comes back from the footer.',
  },
  {
    slug: 'garpez-tv-remote',
    name: 'Garpez.TV Remote',
    price: '€39',
    category: 'Objects',
    icon: '/store/remote.svg',
    size: [108, 192],
    description: 'Point it at Garpez.TV and pick a channel. Point it at your actual TV and enjoy a quiet moment.',
    restock: 'Restock: when we find where we left it.',
  },
  {
    slug: 'one-extra-round-of-revisions',
    name: 'One Extra Round of Revisions',
    price: '€999',
    category: 'Nonsense',
    icon: '/store/revisions.svg',
    size: [192, 108],
    description: 'Redeem for one last tiny change. Fold it twice and it fits neatly inside the scope of work.',
    restock: 'Restock: never, hopefully.',
  },
  {
    slug: 'bottled-oslo-rain',
    name: 'Bottled Oslo Rain',
    price: '€12',
    category: 'Nonsense',
    icon: '/store/rain.svg',
    size: [96, 192],
    description: 'Collected on Darres gate one Tuesday in November. Open the lid for the full cycling-to-work experience.',
    restock: 'Restock: tomorrow, probably. It is Oslo.',
  },
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
