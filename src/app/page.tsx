import Hero from '@/components/home/Hero';
import Library from '@/components/home/Library';
import Manifesto from '@/components/home/Manifesto';
import Motion from '@/components/home/Motion';
import { PalmSymbol } from '@/components/home/Poster';
import Ticker from '@/components/home/Ticker';

export default function Home() {
  return (
    <main>
      <PalmSymbol />
      <Hero />
      <Ticker />
      <Manifesto />
      <Library />
      <Motion />
    </main>
  );
}
