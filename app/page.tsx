import type { Metadata } from 'next';
import { preload } from 'react-dom';
import Landing from './landing';
import { ORGANIZATION, pageMeta } from '@/src/site/seo';

export const metadata: Metadata = pageMeta({ path: '/' });

export default function Page() {
  /* the 3D set starts downloading with the page, not after three.js has booted (6 s later on a
     slow phone). Same request modes as GLTFLoader/TextureLoader, or the browser fetches twice. */
  preload('/assets/landing/tv.glb', { as: 'fetch', crossOrigin: 'anonymous' });
  preload('/assets/landing/tv-faceplate.jpg', { as: 'image', crossOrigin: 'anonymous' });
  preload('/assets/landing/tv-keys.png', { as: 'image', crossOrigin: 'anonymous' });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION) }} />
      <Landing />
    </>
  );
}
