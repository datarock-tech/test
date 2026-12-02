import type { Metadata } from 'next';
import { PageHero, Legal } from '@/components/sections';

export const metadata: Metadata = {
  title: 'Legal',
  description: 'Privacy, terms, cookie and refund policies for DataRock Technologies.',
  alternates: { canonical: '/legal/' }
};

export default function LegalPage() {
  return (
    <>
      <PageHero id="legal-title" title="Legal" showArt={false} lead="Policies for using this website and working with DataRock." />
      <Legal />
    </>
  );
}
