import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { getBusiness } from '@/lib/business';
import CustomerCard from '@/components/CustomerCard';

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 30; // dashboard edits go live within ~30 seconds

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return []; // pages are cached on first visit
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await getBusiness((await params).slug);
  if (!business) return { title: 'Not found' };
  return {
    title: business.name,
    description: business.is_active ? business.tagline : undefined,
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const business = await getBusiness((await params).slug);
  return { themeColor: business?.theme === 'light' ? '#E0E5EC' : '#1E2024' };
}

export default async function Page({ params }: Props) {
  const business = await getBusiness((await params).slug);
  if (!business) notFound();

  if (!business.is_active) {
    return (
      <main data-theme={business.theme} data-accent={business.accent} className="page grid place-items-center">
        <div className="neu-raised rounded-3xl p-8 text-center">
          <h1 className="text-xl font-bold">{business.name}</h1>
          <p className="text-muted mt-2 text-sm">This card is paused right now.</p>
        </div>
      </main>
    );
  }

  return <CustomerCard business={business} />;
}
