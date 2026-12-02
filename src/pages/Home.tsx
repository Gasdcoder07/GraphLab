import { useRef, useState } from 'react';
import { Hero } from '../components/home/Hero';
import { BentoGrid } from '../components/home/BentoGrid';
import { HomeFooter } from '../components/home/HomeFooter';
import { useScrollReveal } from '../components/home/useScrollReveal';
import { ScrollBlur } from '../components/home/ScrollBlur';
import type { LabId } from '../data/labs';
import { heroGutter } from '../styles/ui';
import { useT } from '../prefs/PrefsProvider';

interface HomeProps {
  onOpenGraph: () => void;
}

export function Home({ onOpenGraph }: HomeProps) {
  const [selectedLabId, setSelectedLabId] = useState<LabId>('graphs');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const t = useT();
  useScrollReveal(rootRef);

  return (
    <div ref={rootRef} className="home relative isolation-isolate flex flex-col min-h-screen">
      <ScrollBlur />
      <Hero onOpenGraph={onOpenGraph} />

      {/* Bajo el hero continúa el registro del hero (§IV). */}
      <main
        className={`w-full max-w-[1640px] mx-auto text-hero-text pt-[clamp(72px,10vh,128px)] pb-[clamp(96px,14vh,160px)] ${heroGutter}`}
        aria-label={t.home.main}
      >
        <BentoGrid selectedLabId={selectedLabId} onSelect={setSelectedLabId} />
      </main>

      <div className={`w-full ${heroGutter}`}>
        <HomeFooter />
      </div>
    </div>
  );
}
