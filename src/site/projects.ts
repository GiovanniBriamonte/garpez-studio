/*
 * Projects (Work grid, list and project pages). Order and channels from Figma.
 * Work-card previews live in /public/projects/preview/ (`cardVideo` or `cardImage`).
 * Full project films live in /public/projects/ and fill `heroVideo`.
 */
import type { Tint } from '@/components/ui';

export type Discipline = 'Brand identity' | 'Website' | 'Motion' | 'UI/UX';

export const DISCIPLINE_TINT: Record<Discipline, Tint> = {
  'Brand identity': 'arancio',
  Website: 'viola',
  Motion: 'magenta',
  'UI/UX': 'verde',
};

export type Project = {
  slug: string;
  name: string;
  channel: number;
  disciplines: Discipline[];
  /* what the label shows when it differs from the discipline list (Vegman: "Branding") */
  label?: string;
  /* card proportions in the desktop grid (Figma: 626 × h) and of the media inside it */
  card: { h: number; media: [number, number] };
  /* mobile media proportions (Figma: 350 × h) */
  mobileH: number;
  /* outline colour of the card in KONAMI retro mode (Figma "Retro arcade mode") */
  arcade: Tint;
  title: string;
  about: string;
  whatWeDid: string;
  services: { group: string; items: string[] }[];
  year?: string;
  link?: string;
  /* work-card preview (when both are missing, the Figma placeholder shows) */
  cardVideo?: string;
  cardImage?: string;
  heroVideo?: string;
  /* two stills in place of the film, when there is no video */
  photos?: string[];
  /* 6 frames for the list view */
  frames?: string[];
  /* the big landscape picture at the top when there is no film (decided 3/12: no video in its place) */
  heroImage?: string;
  /* the gallery under the texts, block by block (see Block) */
  blocks?: Block[];
};

/* Gallery blocks: full = one 16:9 piece across the page; pair / trio = side by side at
   one ratio (trio of squares for the Instagram posts). Images or .mp4 (muted loops). */
export type Block = { kind: 'full' | 'pair' | 'trio'; ratio: '16 / 9' | '4 / 3' | '3 / 4' | '1 / 1'; items: string[] };

const SERVICES_BRAND = { group: 'Brand identity', items: ['Strategy', 'Logo', 'Visual system'] };
const SERVICES_WEB = { group: 'Website', items: ['Design', 'Development'] };

export const PROJECTS: Project[] = [
  {
    slug: 'marivo',
    arcade: 'arancio',
    name: 'Marivo',
    channel: 1,
    disciplines: ['Brand identity', 'Website'],
    card: { h: 764, media: [476, 504] },
    mobileH: 350,
    title: "Marivo takes its bearings from a swallow. Three facets of its wing stand for the three partners.",
    about: "Marivo is a maritime data platform. Its identity needed to make sense in two places: out at sea, and on a screen full of information.",
    whatWeDid: "We drew a swallow for its instinct for finding the way home. Three facets make up its wing, one for each founding partner. The same sea colours and precise shapes carry through to the website.",
    services: [SERVICES_BRAND, SERVICES_WEB],
    cardImage: '/projects/preview/marivo-prev.png',
    heroVideo: '/projects/marivo.mp4',
    blocks: [
      { kind: 'full', ratio: '16 / 9', items: ['/projects/p-contents/marivo/9.webp'] },
      { kind: 'trio', ratio: '1 / 1', items: ['/projects/p-contents/marivo/2.webp', '/projects/p-contents/marivo/4.webp', '/projects/p-contents/marivo/5.webp'] },
      { kind: 'pair', ratio: '4 / 3', items: ['/projects/p-contents/marivo/6.webp', '/projects/p-contents/marivo/7.webp'] },
      { kind: 'pair', ratio: '4 / 3', items: ['/projects/p-contents/marivo/8.webp', '/projects/p-contents/marivo/1.webp'] },
    ],
  },
  {
    slug: 'aptide',
    arcade: 'viola',
    name: 'Aptide',
    channel: 2,
    disciplines: ['Brand identity', 'Website', 'Motion', 'UI/UX'],
    card: { h: 545, media: [476, 360] },
    mobileH: 262,
    title: "Aptide gives municipal data a common language, so a council can see what an answer rests on.",
    about: "A question about a school budget can send a council member digging through spreadsheets, reports and past decisions. Aptide brings those sources together so Norwegian municipalities can see what an answer is based on.",
    whatWeDid: "We took a square from the logo and used it to build patterns. The pictograms follow the shapes of the lettering, giving Aptide a family of signs that works across the website, interface and motion pieces.",
    link: "https://aptide.ai",
    services: [SERVICES_BRAND, SERVICES_WEB, { group: 'Motion', items: ['Animation'] }, { group: 'UI/UX', items: ['Interface design'] }],
    cardVideo: '/projects/preview/aptide-prev.mp4',
    heroVideo: '/projects/aptide.mp4',
    blocks: [
      { kind: 'full', ratio: '16 / 9', items: ['/projects/p-contents/aptide/effect.mp4'] },
      { kind: 'trio', ratio: '3 / 4', items: ['/projects/p-contents/aptide/p-01.webp', '/projects/p-contents/aptide/p-02.webp', '/projects/p-contents/aptide/p-03.webp'] },
    ],
  },
  {
    slug: 'osteria-la-grassa',
    arcade: 'arancio',
    name: 'Osteria La Grassa',
    channel: 3,
    disciplines: ['Brand identity', 'Website'],
    card: { h: 607, media: [476, 401] },
    mobileH: 300,
    title: "Osteria La Grassa brings Emilia to Barcelona, with fresh pasta and ragù on Carrer de París.",
    about: "On Carrer de París in Barcelona’s Eixample, La Grassa serves the food of Emilia-Romagna: fresh pasta, tortellini and tagliatelle al ragù.",
    whatWeDid: "We paired hand-lettered script with a small black-and-white illustration. They can sit together as a restaurant sign or stand apart. On the website, the lettering introduces La Grassa and the menu does the talking.",
    link: "https://www.osterialagrassa.es/",
    services: [SERVICES_BRAND, SERVICES_WEB],
    cardVideo: '/projects/preview/lagrassa-loop.mp4',
    heroVideo: '/projects/lagrassa.mp4',
    blocks: [
      { kind: 'pair', ratio: '16 / 9', items: ['/projects/p-contents/la-grassa/effect-1.mp4', '/projects/p-contents/la-grassa/effect-2.mp4'] },
      { kind: 'pair', ratio: '3 / 4', items: ['/projects/p-contents/la-grassa/p-01.webp', '/projects/p-contents/la-grassa/loop-2.mp4'] },
      { kind: 'full', ratio: '16 / 9', items: ['/projects/p-contents/la-grassa/loop.mp4'] },
    ],
  },
  {
    slug: 'rarearth',
    arcade: 'magenta',
    name: 'Rarearth',
    channel: 4,
    disciplines: ['Website'],
    card: { h: 545, media: [476, 360] },
    mobileH: 262,
    title: "Rarearth gives used magnets another life, from old motors back into alloys.",
    about: "Even when a motor stops working, its magnets still contain useful material. Rarearth recovers magnets from old motors and electronics and turns them into alloys that manufacturers can use again.",
    whatWeDid: "We designed and built the website around the journey of a magnet. Visitors can follow the recycling process, explore the resulting materials or go straight to the team about a batch of magnets they want to recycle.",
    link: "https://www.rarearth.it/",
    services: [SERVICES_WEB],
    cardVideo: '/projects/preview/rarearth-prev.mp4',
    heroImage: '/projects/p-contents/rarearth/p-horizontal.webp',
    blocks: [
      { kind: 'full', ratio: '16 / 9', items: ['/projects/p-contents/rarearth/effect-02.mp4'] },
      { kind: 'pair', ratio: '3 / 4', items: ['/projects/p-contents/rarearth/p-01.webp', '/projects/p-contents/rarearth/p-02.webp'] },
      { kind: 'full', ratio: '16 / 9', items: ['/projects/p-contents/rarearth/effect.mp4'] },
    ],
  },
  {
    slug: 'vegman',
    arcade: 'verde',
    name: 'Vegman',
    channel: 5,
    disciplines: ['Brand identity'],
    label: 'Branding',
    card: { h: 607, media: [476, 401] },
    mobileH: 300,
    title: "Vegman, a street food superhero, in chunky orange letters on electric blue.",
    about: "Vegman serves entirely vegan street food. The brief gave us a character to work with from day one: if this place were a person, it would be a superhero.",
    whatWeDid: "We gave Vegman chunky orange lettering on electric blue and a mascot to go with it. The name reads like the title on a comic cover, even when the logo is all you see.",
    services: [SERVICES_BRAND],
    cardImage: '/projects/preview/vegman-prev.png',
    heroImage: '/projects/p-contents/vegman/mockup-02.webp',
    blocks: [
      { kind: 'trio', ratio: '1 / 1', items: ['/projects/p-contents/vegman/insta-01.webp', '/projects/p-contents/vegman/insta-02.webp', '/projects/p-contents/vegman/insta-03.webp'] },
      { kind: 'trio', ratio: '1 / 1', items: ['/projects/p-contents/vegman/loop.mp4', '/projects/p-contents/vegman/mockup.webp', '/projects/p-contents/vegman/mockup-01.webp'] },
    ],
  },
];

export const projectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

export const labelOf = (p: Project) => p.label ?? p.disciplines.join(', ');

export const ch = (n: number) => `CH ${String(n).padStart(2, '0')}`;
