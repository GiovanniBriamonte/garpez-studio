/* Privacy · Figma 192:818 (desktop), 282:3630 (mobile). */
import type { Metadata } from 'next';
import PrivacyBody from '@/components/Privacy';

export const metadata: Metadata = { title: 'Privacy policy · Garpez' };

export default function PrivacyPage() {
  return <PrivacyBody />;
}
