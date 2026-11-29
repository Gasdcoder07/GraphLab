import { Icon } from './ui/Icon';
import { Toggle } from './ui/Toggle';
import { btnActive, btnBase, btnNormal } from '../styles/ui';

interface HeaderProps {
  directed: boolean;
  showDegrees: boolean;
  complementActive: boolean;
  canComplement: boolean;
  onToggleDirected: () => void;
  onToggleDegrees: () => void;
  onToggleComplement: () => void;
}

export function Header({
  directed,
  showDegrees,
  complementActive,
  canComplement,
  onToggleDirected,
  onToggleDegrees,
  onToggleComplement,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-[rgba(5,5,5,0.93)] backdrop-blur-[12px] max-[620px]:static">
      <div className="flex flex-wrap items-center justify-between gap-[14px] w-[min(1640px,100%)] mx-auto px-4 py-3 max-[620px]:items-start">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <a
              className="inline-block mb-[2px] text-text-faint font-mono text-[8px] tracking-[0.16em] uppercase no-underline hover:text-white"
              href="#/"
            >
              ← DSLAB
            </a>
            <h1 className="m-0 text-[20px] font-bold leading-none tracking-[-0.04em] max-[620px]:text-[18px] [&_span]:text-[#777]">
              GRAFO<span>/</span>LAB
            </h1>
            <h2 className="mt-[5px] m-0 text-text-dim font-mono text-[9px] tracking-[0.13em] uppercase max-[620px]:text-[8px]">
              BY: Gasdcoder07
            </h2>
            <p className="mt-[5px] m-0 text-text-dim font-mono text-[9px] tracking-[0.13em] uppercase max-[620px]:text-[8px]">
              Laboratorio de teoría de grafos · análisis en tiempo real
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 max-[620px]:w-full">
          <button
            type="button"
            className={`${btnBase} ${
              complementActive ? btnActive : btnNormal
            }`}
            onClick={onToggleComplement}
            disabled={!canComplement}
            title="Alternar entre el grafo G y su complemento Ḡ"
          >
            <Icon name="complement" size={15} />
            {complementActive ? 'Volver a G' : 'Complemento Ḡ'}
          </button>

          <Toggle
            checked={directed}
            onChange={onToggleDirected}
            label="Dirigido"
            disabled={complementActive}
            title={
              complementActive
                ? 'Desactiva el complemento para cambiar la dirección'
                : 'Interpretar las aristas como pares ordenados'
            }
          />

          <Toggle
            checked={showDegrees}
            onChange={onToggleDegrees}
            label="Grados"
            title="Mostrar la valencia de cada vértice"
          />

          <span
            className="px-[6px] py-1 border border-line text-[#777] font-mono text-[8px] tracking-[0.14em] max-[620px]:hidden"
            aria-hidden="true"
          >
            MONO / 1-BIT
          </span>
        </div>
      </div>
      <div
        className="h-[6px] border-t border-[#111] bg-[image:var(--dots-white-20)] bg-[length:4px_4px] opacity-60"
        aria-hidden="true"
      />
    </header>
  );
}
