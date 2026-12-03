/* Work · Figma 125:106 (grid), 188:309 (list), 278:2892 (mobile). */
import type { Metadata } from 'next';
import WorkIndex from '@/components/Work';
import { PROJECTS } from '@/src/site/projects';
import { pageMeta } from '@/src/site/seo';

export const metadata: Metadata = pageMeta({
  title: 'Work',
  description: `Brand identity, websites, motion and UI/UX by Garpez for ${PROJECTS.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
  path: '/work',
});

export default function WorkPage() {
  return <WorkIndex />;
}
