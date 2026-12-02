/*
 * Projects (Work grid, list and project pages). Order and channels from Figma.
 * TODO(Gyo): texts and gallery stills are placeholders until the content is ready.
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
  /* 6 frames for the list view */
  frames?: string[];
};

const PLACEHOLDER_ABOUT =
  'Introducing a comprehensive brand identity and an engaging website for a cutting-edge maritime data platform, previously recognized as The Gate. This platform is designed to revolutionize the way maritime data is accessed and utilized, offering users a seamless experience that combines innovative technology with user-friendly design.';
const PLACEHOLDER_WHAT = 'Two or three sentences on the problem and the idea behind it. Written like a headline, not like a case study.';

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
    title: 'Marivo: a new identity and website for the maritime data platform once called The Gate.',
    about: PLACEHOLDER_ABOUT,
    whatWeDid: PLACEHOLDER_WHAT,
    services: [SERVICES_BRAND, SERVICES_WEB],
    cardImage: '/projects/preview/marivo-prev.png',
    heroVideo: '/projects/marivo.mp4',
  },
  {
    slug: 'aptide',
    arcade: 'viola',
    name: 'Aptide',
    channel: 2,
    disciplines: ['Brand identity', 'Website', 'Motion', 'UI/UX'],
    card: { h: 545, media: [476, 360] },
    mobileH: 262,
    title: 'Aptide: title of the project, one line.',
    about: PLACEHOLDER_ABOUT,
    whatWeDid: PLACEHOLDER_WHAT,
    services: [SERVICES_BRAND, SERVICES_WEB],
    cardVideo: '/projects/preview/aptide-prev.mp4',
    heroVideo: '/projects/aptide.mp4',
  },
  {
    slug: 'osteria-la-grassa',
    arcade: 'arancio',
    name: 'Osteria La Grassa',
    channel: 3,
    disciplines: ['Brand identity', 'Website'],
    card: { h: 607, media: [476, 401] },
    mobileH: 300,
    title: 'Osteria La Grassa: title of the project, one line.',
    about: PLACEHOLDER_ABOUT,
    whatWeDid: PLACEHOLDER_WHAT,
    services: [SERVICES_BRAND, SERVICES_WEB],
    cardVideo: '/projects/preview/lagrassa-loop.mp4',
    heroVideo: '/projects/lagrassa.mp4',
  },
  {
    slug: 'rarearth',
    arcade: 'magenta',
    name: 'Rarearth',
    channel: 4,
    disciplines: ['Website', 'Motion'],
    card: { h: 545, media: [476, 360] },
    mobileH: 262,
    title: 'Rarearth: title of the project, one line.',
    about: PLACEHOLDER_ABOUT,
    whatWeDid: PLACEHOLDER_WHAT,
    services: [SERVICES_WEB, { group: 'Motion', items: ['Animation'] }],
    cardVideo: '/projects/preview/rarearth-prev.mp4',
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
    title: 'Vegman: title of the project, one line.',
    about: PLACEHOLDER_ABOUT,
    whatWeDid: PLACEHOLDER_WHAT,
    services: [SERVICES_BRAND],
    cardImage: '/projects/preview/vegman-prev.png',
  },
];

export const projectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

export const labelOf = (p: Project) => p.label ?? p.disciplines.join(', ');

export const ch = (n: number) => `CH ${String(n).padStart(2, '0')}`;
