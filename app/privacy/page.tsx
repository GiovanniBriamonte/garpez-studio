/* Privacy · Figma 192:818 (desktop), 282:3630 (mobile). */
import type { Metadata } from 'next';
import PrivacyBody from '@/components/Privacy';
import { pageMeta } from '@/src/site/seo';

export const metadata: Metadata = pageMeta({
  title: 'Privacy policy',
  description: 'What garpez.studio collects, why, who helps us run it, how long we keep it and your rights.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return <PrivacyBody />;
}
