import type { Metadata } from 'next';
import { PageHero, Products, Cta } from '@/components/sections';

export const metadata: Metadata = {
  title: 'Products: Guru Kudumbam and Wheel Notes',
  description: 'Guru Kudumbam and Wheel Notes are apps DataRock designs, builds and runs itself, and the reason we plan every client project for life after launch.',
  alternates: { canonical: '/products/' }
};

export default function ProductsPage() {
  return (
    <>
      <PageHero id="prod-title" title="Products" art={0} lead="Two apps we design, build and run ourselves, and the reason we plan every client project for life after launch." />
      <Products anchors />
      <Cta />
    </>
  );
}
