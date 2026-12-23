import type { ReactNode } from 'react';
import { LabGuide } from './LabGuide';
import { NavMenuTrigger } from './NavMenu';
import { heroFocus, heroGutter } from '../styles/ui';
import { useT } from '../prefs/PrefsProvider';
import type { TopicId } from '../data/curriculum';
import type { GuideContext, GuideStop } from '../lib/labGuide';
import { topicHref } from '../lib/router';

interface LabHeaderProps {
  /** Partes del marca: `GRAFO` + `LAB`, `ÁRBOL` + `LAB`. */
  wordmark: [string, string];
  subtitle: string;
  /** Tema al que vuelve la flecha (laboratorios); sin él vuelve a la home. */
  topic?: TopicId;
  /** Laboratorios y lecciones con laboratorio: muestra la guía de uso (Parte XV). */
  guide?: GuideContext;
  /** Parada de la guía en curso (`useLabView`, VI.12). */
  onGuideStop?: (stop: GuideStop | null) => void;
  /** Controles de la derecha (toggles y píldoras). */
  children?: ReactNode;
}

/** Cabecera de laboratorio en registro hero (DESIGN.md Parte VI.2), genérica para todos los labs. */
export function LabHeader({ wordmark, subtitle, topic, guide, onGuideStop, children }: LabHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-hero-line bg-[var(--hero-header-bg)] backdrop-blur-[14px] backdrop-saturate-150 max-[620px]:relative">
      <div
        className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 w-full max-w-[1640px] min-h-[64px] mx-auto py-[12px] ${heroGutter} ${
          guide ? 'max-[620px]:gap-x-3 max-[620px]:gap-y-[6px] max-[620px]:min-h-0 max-[620px]:py-[8px]' : ''
        }`}
      >
        <div className="flex items-center gap-[18px] min-w-0 max-[620px]:flex-1 max-[620px]:gap-[12px]">
          <HeaderBack topic={topic} compact={!!guide} />
          <span className="w-px h-[24px] bg-hero-line" aria-hidden="true" />
          <div className="min-w-0 max-[620px]:shrink-0">
            <h1 className="m-0 font-display-hero font-normal text-[28px] leading-none tracking-[0.02em] text-hero-text whitespace-nowrap">
              {wordmark[0]}
              <span className="text-hero-muted">/</span>
              {wordmark[1]}
            </h1>
            <p className="mt-[4px] m-0 font-mono text-[10px] tracking-[0.12em] uppercase text-hero-faint max-[767px]:hidden">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-[6px] ml-auto max-[620px]:order-last max-[620px]:w-full max-[620px]:ml-0">{children}</div>
        <div className="flex items-center gap-[6px]">
          {guide && <LabGuide {...guide} onStop={onGuideStop} />}
          <NavMenuTrigger />
        </div>
      </div>
    </header>
  );
}

/**
 * Enlace de vuelta de la cabecera (VI.2, XI.5): en un laboratorio lleva a la
 * página de su tema; en una página de tema, a la home (`DS/LAB`). `compact`:
 * a ≤620px solo la flecha.
 */
export function HeaderBack({ topic, compact = false }: { topic?: TopicId; compact?: boolean }) {
  const t = useT();
  const name = topic ? t.curriculum.topics[topic].name : null;
  return (
    <a
      className={`group inline-flex items-center gap-[6px] min-w-0 text-[14px] text-hero-secondary no-underline whitespace-nowrap transition-colors duration-150 ease-in-out hover:text-hero-text rounded-[4px] ${heroFocus} ${
        compact ? 'max-[620px]:justify-center max-[620px]:size-[44px] max-[620px]:-mx-[12px]' : ''
      }`}
      href={topic ? topicHref(topic) : '#/'}
      aria-label={name ? t.labHeader.backTo(name) : t.labHeader.back}
    >
      <svg
        className="shrink-0 text-hero-accent transition-transform duration-150 ease-in-out group-hover:-translate-x-[2px]"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M13 8H4M7.5 4.5 4 8l3.5 3.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`overflow-hidden text-ellipsis ${compact ? 'max-[620px]:hidden' : ''}`}>{name ?? 'DS/LAB'}</span>
    </a>
  );
}
