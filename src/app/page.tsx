import Hero from '@/components/home/Hero';
import Manifesto from '@/components/home/Manifesto';
import Motion from '@/components/home/Motion';
import Ticker from '@/components/home/Ticker';

export default function Home() {
  return (
    <main>
      <Hero />
      <Ticker />
      <Manifesto />
      <Motion />
    </main>
  );
}
