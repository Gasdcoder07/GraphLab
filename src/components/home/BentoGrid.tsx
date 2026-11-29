import { LabSelector } from './LabSelector';
import { MathPanel, MethodPanel, RepoPanel } from './HomePanels';
import type { LabId } from '../../data/labs';

interface BentoGridProps {
  selectedLabId: LabId;
  onSelect: (id: LabId) => void;
  onOpenGraph: () => void;
}

export function BentoGrid({
  selectedLabId,
  onSelect,
  onOpenGraph,
}: BentoGridProps) {
  return (
    <div
      className="grid grid-cols-12 gap-4 items-stretch max-[620px]:gap-3"
      aria-label="Laboratorios, método y estructura matemática"
    >
      <LabSelector
        selectedLabId={selectedLabId}
        onSelect={onSelect}
        onOpenGraph={onOpenGraph}
      />
      <MathPanel />
      <MethodPanel />
      <RepoPanel />
    </div>
  );
}
