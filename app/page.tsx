import type { Metadata } from 'next';
import Landing from './landing';
import { ORGANIZATION, pageMeta } from '@/src/site/seo';

export const metadata: Metadata = pageMeta({ path: '/' });

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION) }} />
      <Landing />
    </>
  );
}
