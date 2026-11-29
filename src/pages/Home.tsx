import { Hero } from '../components/home/Hero';

interface HomeProps {
  onOpenGraph: () => void;
}

export function Home({ onOpenGraph }: HomeProps) {
  return (
    <div className="home relative isolation-isolate flex flex-col min-h-screen">
      <Hero onOpenGraph={onOpenGraph} />
    </div>
  );
}
