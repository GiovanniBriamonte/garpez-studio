/* Store · Figma 190:437 (desktop), 281:3316 (mobile). */
import type { Metadata } from 'next';
import { StoreGrid } from '@/components/Store';

export const metadata: Metadata = { title: 'Store · Garpez' };

export default function StorePage() {
  return <StoreGrid />;
}
