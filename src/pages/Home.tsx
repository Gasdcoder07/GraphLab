import { useState } from 'react';
import { Hero } from '../components/home/Hero';
import { BentoGrid } from '../components/home/BentoGrid';
import { HomeFooter } from '../components/home/HomeFooter';
import type { LabId } from '../data/labs';

interface HomeProps {
  onOpenGraph: () => void;
}

/*
 * Márgenes laterales compartidos con el nav y los bloques del hero
 * (§III.2) para que logo, bloque izquierdo y paneles queden alineados.
 */
const HOME_GUTTER = 'px-[clamp(20px,4.4vw,64px)]';

export function Home({ onOpenGraph }: HomeProps) {
  const [selectedLabId, setSelectedLabId] = useState<LabId>('graphs');

  return (
    <div className="home relative isolation-isolate flex flex-col min-h-screen">
      <Hero onOpenGraph={onOpenGraph} />

      {/* Bajo el hero continúa el registro del hero (§IV). */}
      <main
        className={`w-full max-w-[1640px] mx-auto text-hero-text pt-[clamp(72px,10vh,128px)] pb-[clamp(96px,14vh,160px)] ${HOME_GUTTER}`}
        aria-label="Laboratorios y método"
      >
        <BentoGrid selectedLabId={selectedLabId} onSelect={setSelectedLabId} />
      </main>

      <div className={`w-full ${HOME_GUTTER}`}>
        <HomeFooter />
      </div>
    </div>
  );
}
