import { memo } from 'react';
import { Toggle } from './ui/Toggle';
import { LabHeader } from './LabHeader';
import type { GuideStop } from '../lib/labGuide';
import { useT } from '../prefs/PrefsProvider';
import { heroIconPill, heroPillActive, heroPillNormal } from '../styles/ui';

interface HeaderProps {
  directed: boolean;
  showDegrees: boolean;
  complementActive: boolean;
  canComplement: boolean;
  onToggleDirected: () => void;
  onToggleDegrees: () => void;
  onToggleComplement: () => void;
  /** Marca y metadato en modo lección (`LECCIÓN/7.4`, título); por defecto, los del laboratorio. */
  wordmark?: [string, string];
  subtitle?: string;
  /** La guía de uso habla de la teoría en lugar de las familias. */
  lesson: boolean;
  onGuideStop?: (stop: GuideStop | null) => void;
}

/** Cabecera de GRAFO/LAB (DESIGN.md §VI.2): `LabHeader` con el complemento y los toggles del grafo. */
export const Header = memo(function Header({
  directed,
  showDegrees,
  complementActive,
  canComplement,
  onToggleDirected,
  onToggleDegrees,
  onToggleComplement,
  wordmark,
  subtitle,
  lesson,
  onGuideStop,
}: HeaderProps) {
  const t = useT();
  const th = t.graph.header;
  return (
    <LabHeader
      topic="graphs"
      wordmark={wordmark ?? t.wordmarks.graph}
      subtitle={subtitle ?? t.graph.subtitle}
      guide={{ lesson, graph: true }}
      onGuideStop={onGuideStop}
    >
      <button
        type="button"
        className={`${heroIconPill} ${complementActive ? heroPillActive : heroPillNormal} font-mono text-[14px] font-medium`}
        onClick={onToggleComplement}
        disabled={!canComplement}
        aria-pressed={complementActive}
        aria-label={complementActive ? th.backToG : th.complement}
        title={`${complementActive ? th.backToG : th.complement} · ${canComplement ? th.complementOn : th.complementOff}`}
      >
        {/* Glifo: lo que muestra el clic (Ḡ apagado; G para volver). */}
        <span aria-hidden="true">{complementActive ? 'G' : 'Ḡ'}</span>
      </button>

      <Toggle
        checked={directed}
        onChange={onToggleDirected}
        label={th.directed}
        glyph="directed"
        disabled={complementActive}
        title={complementActive ? th.directedLocked : th.directedTitle}
      />

      <Toggle checked={showDegrees} onChange={onToggleDegrees} label={th.degrees}
 glyph="degrees" title={th.degreesTitle} />
    </LabHeader>
  );
});
