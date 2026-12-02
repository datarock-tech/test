import type { Metadata } from 'next';
import { PageHero, Cta } from '@/components/sections';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true }, alternates: { canonical: null } };
import { Button } from '@/components/Button';

export default function NotFound() {
  return (
    <>
      <PageHero id="nf-title" title="This page doesn’t exist" art={3} lead={<>The link may be out of date. <span className="on-ink" style={{ display: 'inline-flex', marginTop: 24 }}><Button href="/">Go to the homepage</Button></span></>} />
      <Cta />
    </>
  );
}
