import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  GUIDE_DOCK_WIDTH,
  GUIDE_STOPS,
  guideCopyId,
  loadGuideSeen,
  placeGuide,
  recordGuideSeen,
  type GuideContext,
  type GuidePlacement,
  type GuideStop,
} from '../lib/labGuide';
import { useT } from '../prefs/PrefsProvider';
import {
  heroBody,
  heroCard,
  heroCardTitle,
  heroIconPill,
  heroLabel,
  heroPill,
  heroPillActive,
  heroPillGhost,
  heroPillNormal,
} from '../styles/ui';

/** Espera a que el laboratorio esté pintado (y termine `animate-lab-swap`). */
const AUTO_OPEN_DELAY = 600;
/** Alto de la cabecera fija más aire: la zona no debe quedar debajo. */
const HEADER_CLEARANCE = 88;
/** Aire entre la zona y el recuadro que la enmarca. */
const SPOT_PADDING = 4;

const findZone = (stop: GuideStop) => document.querySelector<HTMLElement>(`[data-guide="${stop}"]`);

/** Un modal nativo o el menú del temario abierto tienen prioridad sobre la guía. */
const modalOpen = () => document.querySelector('dialog[open], [data-open="true"] > [aria-modal="true"]') !== null;

/** `Espacio` activa el botón enfocado; sin esto llegaría (por React) al atajo de la traza. */
const keepSpace = (event: ReactKeyboardEvent) => {
  if (event.key === ' ') event.stopPropagation();
};

const samePlacement = (a: GuidePlacement | null, b: GuidePlacement) =>
  a !== null && a.side === b.side && (a.side === 'dock' || b.side === 'dock' || (a.x === b.x && a.y === b.y));

interface LabGuideProps extends GuideContext {
  /** Parada que se va a mostrar (`null` al cerrar): en una columna, la página cambia a su vista. */
  onStop?: (stop: GuideStop | null) => void;
}

/**
 * Guía de uso del laboratorio (DESIGN.md Parte XV): botón `?` de la cabecera y
 * tarjeta anclada a cada zona `data-guide`. Se abre sola una única vez, en el
 * primer laboratorio visitado. No es modal: el laboratorio sigue operativo.
 */
export function LabGuide({ lesson, graph, onStop }: LabGuideProps) {
  const t = useT();
  const tg = t.guide;
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  /** Scroll previo a la guía; `null` si la guía no ha desplazado la página. */
  const scrollBack = useRef<number | null>(null);
  const focusOnOpen = useRef(false);
  /* Paradas cuya zona existe; vacío = cerrada. */
  const [stops, setStops] = useState<GuideStop[]>([]);
  const [index, setIndex] = useState(0);
  const [placement, setPlacement] = useState<GuidePlacement | null>(null);

  const open = stops.length > 0;
  const stop = stops[index] ?? null;
  const last = index === stops.length - 1;

  const start = useCallback((focus: boolean) => {
    const present = GUIDE_STOPS.filter((id) => findZone(id) !== null);
    if (present.length === 0) return;
    recordGuideSeen();
    focusOnOpen.current = focus;
    setIndex(0);
    setPlacement(null);
    setStops(present);
    /* Mismo lote que la parada: al medir la zona, su vista ya está visible. */
    onStop?.(present[0]);
  }, [onStop]);

  const close = useCallback(() => {
    /* El foco vuelve al botón solo si estaba en la tarjeta: quien opera el lab lo conserva. */
    if (cardRef.current?.contains(document.activeElement)) buttonRef.current?.focus({ preventScroll: true });
    if (scrollBack.current !== null) window.scrollTo({ top: scrollBack.current });
    scrollBack.current = null;
    setStops([]);
    onStop?.(null);
  }, [onStop]);

  const goTo = (next: number) => {
    /* «Atrás» desaparece en la primera parada: el foco pasa a la tarjeta. */
    if (next === 0) cardRef.current?.focus({ preventScroll: true });
    setIndex(next);
    onStop?.(stops[next]);
  };

  useEffect(() => {
    if (loadGuideSeen()) return;
    const timer = window.setTimeout(() => {
      if (!loadGuideSeen() && !modalOpen()) start(false);
    }, AUTO_OPEN_DELAY);
    return () => window.clearTimeout(timer);
  }, [start]);

  /* Enmarca la zona activa (el resto se oscurece) y mantiene la tarjeta junto a ella. */
  useLayoutEffect(() => {
    const card = cardRef.current;
    const zone = stop && findZone(stop);
    if (!card || !zone) return;

    const place = () => {
      const rect = zone.getBoundingClientRect();
      if (spotRef.current) {
        Object.assign(spotRef.current.style, {
          left: `${rect.left - SPOT_PADDING}px`,
          top: `${rect.top - SPOT_PADDING}px`,
          width: `${rect.width + 2 * SPOT_PADDING}px`,
          height: `${rect.height + 2 * SPOT_PADDING}px`,
        });
      }
      const next = placeGuide(
        rect,
        { width: card.offsetWidth, height: card.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
      );
      setPlacement((current) => (samePlacement(current, next) ? current : next));
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(zone);
    observer.observe(card);
    /* `capture`: también el scroll interno de las columnas. */
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [stop]);

  /* Lleva la zona a la vista. Solo desplaza la página: con la retícula a alto fijo no hace nada. */
  useEffect(() => {
    const zone = stop && findZone(stop);
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    const docked = window.innerWidth <= GUIDE_DOCK_WIDTH;
    const bottom = window.innerHeight - (docked ? (cardRef.current?.offsetHeight ?? 0) + 24 : 0);
    const fits = rect.height <= bottom - HEADER_CLEARANCE;
    /* Una zona más alta que la pantalla basta con que empiece a la vista. */
    const visible = rect.top >= 0 && (fits ? rect.bottom <= bottom : rect.top <= bottom / 2);
    if (visible) return;
    scrollBack.current ??= window.scrollY;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: window.scrollY + rect.top - HEADER_CLEARANCE, behavior: reduced ? 'auto' : 'smooth' });
  }, [stop]);

  useEffect(() => {
    if (open && focusOnOpen.current) cardRef.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || modalOpen()) return;
      event.preventDefault();
      close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  const copy = stop ? tg.stops[guideCopyId(stop, { lesson, graph })] : null;
  const floating = placement && placement.side !== 'dock' ? placement : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`${heroIconPill} ${open ? heroPillActive : heroPillNormal} font-mono text-[14px] font-medium`}
        onClick={() => (open ? close() : start(true))}
        onKeyDown={keepSpace}
        aria-expanded={open}
        aria-label={tg.open}
        title={tg.openTitle}
      >
        <span aria-hidden="true">?</span>
      </button>
      {/* Región viva persistente: anuncia la guía sin mover el foco. */}
      <span className="sr-only" role="status">
        {copy ? `${tg.kicker(index + 1, stops.length)}. ${copy.title}. ${copy.body}` : ''}
      </span>

      {/* Portal: el `backdrop-filter` de la cabecera rompería `position: fixed`. */}
      {copy &&
        createPortal(
          <>
            <div ref={spotRef} className="guide-spot" aria-hidden="true" />
            <div
              ref={cardRef}
              role="dialog"
              aria-labelledby={titleId}
              tabIndex={-1}
              onKeyDown={keepSpace}
              className={`guide-paper fixed z-[45] w-[min(320px,calc(100vw-24px))] rounded-[16px] bg-hero-ink text-hero-text shadow-[var(--zen-shadow)] outline-none ${
                floating ? '' : 'left-1/2 -translate-x-1/2 bottom-[max(12px,env(safe-area-inset-bottom))]'
              } ${placement ? '' : 'invisible'}`}
              style={floating ? { left: floating.x, top: floating.y } : undefined}
            >
              <div className={`${heroCard} px-[18px] py-[16px]`}>
                <span className={heroLabel}>{tg.kicker(index + 1, stops.length)}</span>
                <h2 id={titleId} className={heroCardTitle}>
                  {copy.title}
                </h2>
                <p className={`${heroBody} mt-[8px]`}>{copy.body}</p>
                <div className="flex items-center gap-[6px] mt-[16px]">
                  {!last && (
                    <button type="button" className={`${heroPill} ${heroPillGhost} -ml-[12px]`} onClick={close}>
                      {tg.skip}
                    </button>
                  )}
                  <div className="flex items-center gap-[6px] ml-auto">
                    {index > 0 && (
                      <button type="button" className={`${heroPill} ${heroPillNormal}`} onClick={() => goTo(index - 1)}>
                        {tg.prev}
                      </button>
                    )}
                    <button
                      type="button"
                      className={`${heroPill} ${heroPillActive}`}
                      onClick={() => (last ? close() : goTo(index + 1))}
                    >
                      {last ? tg.finish : tg.next}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
