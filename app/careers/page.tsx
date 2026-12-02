import type { Metadata } from 'next';
import { PageHero, CareersWhy, Apply } from '@/components/sections';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Join DataRock’s engineering team in Kochi and work across client systems and our own products, from discovery to maintenance.',
  alternates: { canonical: '/careers/' }
};

export default function CareersPage() {
  return (
    <>
      <PageHero id="careers-title" title="Build software that lasts, with us" art={1} lead="We’re always glad to hear from talented people. Send your CV and a short note about the role you’re interested in." />
      <CareersWhy />
      <Apply />
    </>
  );
}
