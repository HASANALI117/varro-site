import CityFinale from '@/components/home/CityFinale';
import Faq from '@/components/home/Faq';
import FeatureCards from '@/components/home/FeatureCards';
import Hero from '@/components/home/Hero';
import Library from '@/components/home/Library';
import Manifesto from '@/components/home/Manifesto';
import Motion from '@/components/home/Motion';
import Plans from '@/components/home/Plans';
import { PalmSymbol } from '@/components/home/Poster';
import Screens from '@/components/home/Screens';
import Ticker from '@/components/home/Ticker';

export default function Home() {
  return (
    <main>
      <PalmSymbol />
      <Hero />
      <Ticker />
      <Manifesto />
      <Library />
      <Screens />
      <FeatureCards />
      <Plans />
      <CityFinale />
      <Faq />
      <Motion />
    </main>
  );
}
