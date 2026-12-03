/*
 * Search and share metadata: one helper so every page gets the same set
 * (title, description, canonical URL, Open Graph card). X/Twitter reads the
 * Open Graph tags; the layout only adds `twitter:card`.
 * Share images live in /public/og/ (1200 × 630): garpez.png for the studio pages,
 * <project slug>.jpg for each project (a frame of its film or a picture from it).
 */
import type { Metadata } from 'next';
import { EMAIL, INSTAGRAM_URL, LINKEDIN_URL } from './links';

export const SITE_URL = 'https://garpez.studio';
export const SITE_NAME = 'Garpez';
/* words from the Info page: the intro and the headline */
export const SITE_DESCRIPTION = 'Garpez is a small branding studio in Oslo. Two people, Gio & Andrea, making brands, websites and motion.';

const STUDIO_IMAGE = { url: '/og/garpez.png', alt: 'Garpez: two people making brands, websites and motion.' };

type PageMeta = {
  /* shown as "<title> · Garpez"; leave it out on the home page */
  title?: string;
  description?: string;
  path: string;
  image?: { url: string; alt: string };
};

export function pageMeta({ title, description = SITE_DESCRIPTION, path, image = STUDIO_IMAGE }: PageMeta): Metadata {
  const full = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · Branding studio in Oslo`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en',
      url: path,
      title: full,
      description,
      images: [{ ...image, width: 1200, height: 630 }],
    },
  };
}

/* the studio, for search engines (schema.org), on the home page */
export const ORGANIZATION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  legalName: 'Garpez AS',
  url: SITE_URL,
  logo: `${SITE_URL}/system/favicon.svg`,
  image: `${SITE_URL}${STUDIO_IMAGE.url}`,
  description: SITE_DESCRIPTION,
  email: EMAIL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Darres gate 12',
    postalCode: '0175',
    addressLocality: 'Oslo',
    addressCountry: 'NO',
  },
  sameAs: [INSTAGRAM_URL, LINKEDIN_URL],
};
