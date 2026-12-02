import type { Metadata } from 'next';
import { PageHero, ContactSection } from '@/components/sections';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Tell DataRock what you’re building. Office in Palarivattom, Kochi. Call +91 73066 53524 or email info@datarocktech.com.',
  alternates: { canonical: '/contact/' }
};

export default function ContactPage() {
  return (
    <>
      <PageHero id="contact-title" title="Tell us what you’re building" art={2} lead="Whether it’s a new product, a system to modernise or a long-term technology partner, your enquiry goes straight to our team." />
      <ContactSection />
    </>
  );
}
