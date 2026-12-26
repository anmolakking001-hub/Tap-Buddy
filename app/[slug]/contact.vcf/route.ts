import { getBusiness } from '@/lib/business';
import { buildVCard } from '@/lib/vcard';

// A real server response downloads far more reliably than a Blob on iOS and in-app browsers.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business || !business.is_active || !business.show_contact) return new Response('Not found', { status: 404 });

  return new Response(buildVCard(business), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `attachment; filename="${business.slug}.vcf"`,
    },
  });
}
