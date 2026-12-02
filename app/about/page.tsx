import type { Metadata } from 'next';
import { PageHero, Story, Stats, Why, Office, Cta } from '@/components/sections';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'DataRock Technologies LLP is an engineering studio in Palarivattom, Kochi, building software that lasts for growing businesses.',
  alternates: { canonical: '/about/' }
};

export default function AboutPage() {
  return (
    <>
      <PageHero id="about-title" title="About DataRock" lead="An engineering studio in Kochi, Kerala, building software that lasts." />
      <Story />
      <Stats />
      <Why />
      <Office />
      <Cta />
    </>
  );
}
