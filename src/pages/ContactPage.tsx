import { useSeo, useSettings } from '@/hooks';
import { Breadcrumbs } from '@/components/ui';
import { ContactBlock } from './HomePage';

export default function ContactPage() {
  const s = useSettings();
  useSeo({
    title: 'კონტაქტი',
    description: `დაგვიკავშირდით: ${s.phone}, ${s.email}. მისამართი: ${s.address}. ${s.workingHours}.`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: s.companyName,
      telephone: s.phone,
      email: s.email,
      address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'ბათუმი', addressCountry: 'GE' },
      openingHours: 'Mo-Sa 09:00-19:00',
    },
  });
  return (
    <div className="container-x pb-20 pt-6">
      <Breadcrumbs items={[{ label: 'კონტაქტი' }]} />
      <h1 className="mb-8 mt-3 text-3xl font-bold tracking-tight text-navy-900">კონტაქტი</h1>
      <ContactBlock />
    </div>
  );
}
