import type { Metadata } from 'next';
import { PageHero, ServiceDetails, Process, Cta } from '@/components/sections';

export const metadata: Metadata = {
  title: 'Services: Mobile, Web, Enterprise & Cloud Development',
  description: 'Mobile apps, web applications, enterprise software and cloud solutions from one team in Kochi, Kerala, built to stay maintained after launch.',
  alternates: { canonical: '/services/' }
};

export default function ServicesPage() {
  return (
    <>
      <PageHero id="svc-title" title="Services" lead="Mobile, web, enterprise and cloud: four layers of the same stack, delivered by one team that stays with you after launch." />
      <ServiceDetails />
      <Process />
      <Cta />
    </>
  );
}
