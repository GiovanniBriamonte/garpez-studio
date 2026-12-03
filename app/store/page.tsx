/* Store · Figma 190:437 (desktop), 281:3316 (mobile). */
import type { Metadata } from 'next';
import { StoreGrid } from '@/components/Store';
import { pageMeta } from '@/src/site/seo';

export const metadata: Metadata = pageMeta({
  title: 'Store',
  description: 'Everything is sold out. Come back later, or bribe us in the chat.',
  path: '/store',
});

export default function StorePage() {
  return <StoreGrid />;
}
