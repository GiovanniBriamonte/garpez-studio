/* Product · Figma 190:598 (desktop), 281:3494 (mobile). */
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PRODUCTS, productBySlug } from '@/src/site/store';
import { ProductDetail } from '@/components/Store';
import { pageMeta } from '@/src/site/seo';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

/* the whole page depends on the slug, so it cannot paint before reading the URL */
export const instant = false;

export async function generateMetadata({ params }: PageProps<'/store/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return pageMeta({ title: p.name, description: p.description, path: `/store/${p.slug}` });
}

export default async function ProductPage({ params }: PageProps<'/store/[slug]'>) {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();
  return <ProductDetail p={p} />;
}
