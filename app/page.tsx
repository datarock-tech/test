import { Hero, Statement, Starts, Stats, Showcase, Products, Process, Why, Early, Cta } from '@/components/sections';

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Starts />
      <Stats />
      <Showcase />
      <Products />
      <Process id="process" />
      <Why />
      <Early />
      <Cta />
    </>
  );
}
