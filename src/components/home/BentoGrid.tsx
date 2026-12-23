import { LabSelector } from './LabSelector';
import { MethodPanel } from './HomePanels';
import type { TopicId } from '../../data/curriculum';

interface BentoGridProps {
  selectedLabId: TopicId;
  onSelect: (id: TopicId) => void;
}

/** Secciones bajo el hero, apiladas con el ritmo editorial del hero (§IV.2). */
export function BentoGrid({ selectedLabId, onSelect }: BentoGridProps) {
  return (
    <div className="flex flex-col gap-[clamp(96px,14vh,160px)]">
      <LabSelector selectedLabId={selectedLabId} onSelect={onSelect} />
      <MethodPanel />
    </div>
  );
}
