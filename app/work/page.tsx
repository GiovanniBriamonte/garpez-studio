/* Work · Figma 125:106 (grid), 188:309 (list), 278:2892 (mobile). */
import type { Metadata } from 'next';
import WorkIndex from '@/components/Work';

export const metadata: Metadata = { title: 'Work · Garpez' };

export default function WorkPage() {
  return <WorkIndex />;
}
