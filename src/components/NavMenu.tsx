import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { CURRICULUM, type TopicId } from '../data/curriculum';
import { labHref, topicHref } from '../lib/router';
import { useT } from '../prefs/PrefsProvider';
import { heroAccentIndex, heroAccentIndexOn, heroFocus, heroHeadline, heroLabel, heroMeta } from '../styles/ui';
import { StatusPill } from './ui/StatusPill';
import { PrefsControls } from './ui/PrefsControls';
import { Icon } from './ui/Icon';

/**
 * Menú del temario (DESIGN.md §VI.9): drawer lateral derecho con los temas de
 * `data/curriculum.ts` (tema → página; si tiene laboratorio, enlace `LAB`). El drawer vive en `App.tsx` (por encima del router), así
 * que su animación de cierre sobrevive al cambio de ruta; cada barra solo
 * renderiza el botón `NavMenuTrigger`.
 */

/** Página actual: la home (`topic: null`), la página de un tema o su laboratorio. */
export interface NavCurrent {
  topic: TopicId | null;
  lab: boolean;
}

interface NavMenuContextValue {
  open: boolean;
  panelId: string;
  toggle: (trigger: HTMLElement) => void;
}

const NavMenuContext = createContext<NavMenuContextValue | null>(null);

/* Curva compartida con `animate-lab-swap` (tailwind.css). */
const EASE_OUT = 'ease-[cubic-bezier(0.22,1,0.36,1)]';

const ROW =
  `grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-[12px] w-full px-[16px] py-[14px] rounded-[16px] no-underline text-left ${heroFocus} ` +
  'transition-colors max-[620px]:flex-1 max-[620px]:min-h-[56px] max-[620px]:py-[10px] max-[620px]:px-[16px]';

const FOCUSABLE = 'a[href]:not([aria-disabled="true"]), button:not([disabled])';

interface NavMenuProviderProps {
  current: NavCurrent;
  children: ReactNode;
}

export function NavMenuProvider({ current, children }: NavMenuProviderProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    /* Devuelve el foco al botón que abrió el menú, si sigue en la página. */
    const trigger = triggerRef.current;
    if (trigger?.isConnected) trigger.focus();
  }, []);

  const toggle = useCallback(
    (trigger: HTMLElement) => {
      if (open) {
        close();
        return;
      }
      triggerRef.current = trigger;
      setOpen(true);
    },
    [open, close],
  );

  /* Navegar cierra el menú (el foco no vuelve: el botón pertenece a la página anterior). */
  useEffect(() => {
    const handleHash = () => setOpen(false);
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);

  const value = useMemo(() => ({ open, panelId, toggle }), [open, panelId, toggle]);

  return (
    <NavMenuContext.Provider value={value}>
      {children}
      {createPortal(
        <NavDrawer
          open={open}
          panelId={panelId}
          panelRef={panelRef}
          current={current}
          onClose={close}
        />,
        document.body,
      )}
    </NavMenuContext.Provider>
  );
}

interface NavDrawerProps {
  open: boolean;
  panelId: string;
  panelRef: RefObject<HTMLDivElement | null>;
  current: NavCurrent;
  onClose: () => void;
}

function NavDrawer({ open, panelId, panelRef, current, onClose }: NavDrawerProps) {
  const titleId = `${panelId}-title`;
  const t = useT();

  return (
    <div className="fixed inset-0 z-50 pointer-events-none" data-open={open} inert={!open}>
      {/* Velo: oscurece el lab sin blur (VI.5). */}
      <div
        className={`absolute inset-0 bg-[var(--hero-ink)]/60 transition-opacity duration-240 ease-out ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0'
        }`}
        aria-hidden="true"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`absolute right-0 top-0 flex flex-col w-[min(380px,100vw)] h-dvh overflow-y-auto border-l max-[620px]:inset-0 max-[620px]:w-full max-[620px]:border-l-0 border-hero-line bg-hero-ink text-hero-text pointer-events-auto transition-transform will-change-transform ${
          open ? `translate-x-0 duration-320 ${EASE_OUT}` : 'translate-x-full duration-220 ease-in'
        }`}
      >
        <div
          className="absolute inset-x-0 top-0 h-[60vh] bg-[image:var(--hero-bg)] pointer-events-none [mask-image:linear-gradient(to_bottom,#000_30%,transparent)]"
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-3 px-[22px] pt-[20px] pb-[16px] border-b border-hero-line max-[620px]:items-center max-[620px]:px-[16px] max-[620px]:pt-[14px] max-[620px]:pb-[12px]">
          <div>
            <span className={`${heroLabel} max-[620px]:hidden`}>{t.nav.kicker}</span>
            <h2 id={titleId} className={`${heroHeadline} mt-[8px] text-[26px] max-[620px]:mt-0 max-[620px]:text-[20px]`}>
              {t.nav.title}
            </h2>
          </div>
          <button
            type="button"
            className={`inline-flex items-center justify-center w-[40px] h-[40px] max-[620px]:size-[44px] rounded-full border-0 bg-[var(--hero-cta-bg)] text-hero-text cursor-pointer transition-colors duration-150 ease-in-out hover:bg-[var(--hero-cta-bg-hover)] ${heroFocus}`}
            onClick={onClose}
            aria-label={t.nav.close}
          >
            <MenuGlyph open />
          </button>
        </div>

        <nav className="relative flex flex-col gap-[6px] px-[12px] py-[14px] max-[620px]:flex-1 max-[620px]:gap-[6px] max-[620px]:py-[12px]" aria-label={t.nav.title}>
          {CURRICULUM.map((topic, index) => {
            const name = t.curriculum.topics[topic.id].name;
            const isTopic = current.topic === topic.id && !current.lab;
            const isLab = current.topic === topic.id && current.lab;
            const style = { '--i': index } as CSSProperties;
            /* Stagger al abrir; al cerrar, sin retardo. */
            const motion = open
              ? `opacity-100 translate-x-0 duration-320 ${EASE_OUT} [transition-delay:calc(var(--i)*40ms+80ms)] motion-reduce:[transition-delay:0ms]`
              : 'opacity-0 translate-x-[12px] duration-150 ease-in';
            const closeIfCurrent = (here: boolean) => (event: MouseEvent) => {
              if (here) {
                event.preventDefault();
                onClose();
              }
            };

            return (
              <div key={topic.id} style={style} className={`relative flex transition-[opacity,translate] max-[620px]:flex-1 max-[620px]:max-h-[76px] ${motion}`}>
                <a
                  href={topicHref(topic.id)}
                  aria-current={isTopic ? 'page' : undefined}
                  className={`group ${ROW} ${
                    current.topic === topic.id
                      ? 'bg-[var(--hero-block-bg-active)]'
                      : 'bg-[var(--hero-block-bg)] hover:bg-[var(--hero-block-bg-hover)]'
                  }`}
                  onClick={closeIfCurrent(isTopic)}
                >
                  <span className={`font-mono text-[11px] font-medium tracking-[0.08em] tabular-nums max-[620px]:text-[12px] ${heroAccentIndex} ${current.topic === topic.id ? heroAccentIndexOn : 'text-hero-faint'}`}>
                    {topic.index}
                  </span>
                  <span className="flex flex-col gap-[3px] min-w-0">
                    <span className="text-[15px] font-medium tracking-[-0.01em] text-hero-text max-[620px]:text-[17px]">{name}</span>
                    <span className={`${heroMeta} text-[10px] overflow-hidden text-ellipsis max-[620px]:hidden`}>
                      {t.nav.lessons(topic.lessons.length)}
                    </span>
                  </span>
                  {/* Hueco del enlace al lab (hermano posicionado: no se anidan enlaces). */}
                  {topic.status === 'design' ? (
                    <StatusPill active={false}>{t.status.design}</StatusPill>
                  ) : (
                    <span className="w-[52px] max-[620px]:w-[76px]" aria-hidden="true" />
                  )}
                </a>
                {topic.lab && (
                  <a
                    href={labHref(topic.id)}
                    aria-current={isLab ? 'page' : undefined}
                    aria-label={t.nav.openLab(name)}
                    title={t.nav.openLab(name)}
                    className={`absolute right-[12px] top-1/2 -translate-y-1/2 inline-flex items-center gap-[4px] h-[28px] px-[10px] rounded-full font-mono text-[10px] font-medium tracking-[0.12em] no-underline transition-colors duration-150 ease-in-out max-[620px]:h-[44px] max-[620px]:px-[16px] max-[620px]:text-[12px] ${heroFocus} ${
                      isLab
                        ? 'bg-hero-text text-hero-ink'
                        : 'bg-[var(--hero-cta-bg)] text-hero-text hover:bg-[var(--hero-cta-bg-hover)]'
                    }`}
                    onClick={closeIfCurrent(isLab)}
                  >
                    {t.nav.lab}
                    <span aria-hidden="true">→</span>
                  </a>
                )}
              </div>
            );
          })}
        </nav>

        {/* En móvil (≤620px) los dos pies se funden en una fila: Inicio · tema/idioma · GitHub. */}
        <div className="relative mt-auto flex flex-col max-[620px]:flex-row max-[620px]:items-center max-[620px]:gap-[10px] max-[620px]:px-[16px] max-[620px]:pt-[14px] max-[620px]:pb-[max(14px,env(safe-area-inset-bottom))] max-[620px]:border-t max-[620px]:border-hero-line">
          <div className="flex items-center justify-between gap-3 px-[22px] py-[16px] border-t border-hero-line max-[620px]:contents">
            <PrefsControls touch />
          </div>

          <div className="flex items-center justify-between gap-3 px-[22px] py-[18px] border-t border-hero-line max-[620px]:contents">
            <a
              href="#/"
              aria-current={current.topic === null ? 'page' : undefined}
              className={`group inline-flex items-center gap-[6px] text-[14px] no-underline max-[620px]:order-first max-[620px]:mr-auto max-[620px]:min-h-[44px] max-[620px]:-ml-[10px] max-[620px]:px-[10px] max-[620px]:text-[16px] max-[620px]:rounded-full rounded-[4px] transition-colors duration-150 ease-in-out ${heroFocus} ${
                current.topic === null ? 'text-hero-text' : 'text-hero-secondary hover:text-hero-text'
              }`}
              onClick={(event) => {
                if (current.topic === null) {
                  event.preventDefault();
                  onClose();
                }
              }}
            >
              <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:-translate-x-[2px] [&_svg]:rotate-180">
                <Arrow />
              </span>
              {t.nav.home}
            </a>
            <a
              href="https://github.com/gasdcoder07"
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center text-hero-secondary no-underline rounded-[4px] max-[620px]:size-[44px] max-[620px]:rounded-full max-[620px]:bg-[var(--hero-cta-bg)] max-[620px]:text-hero-text transition-colors duration-150 ease-in-out hover:text-hero-text ${heroFocus}`}
              aria-label={t.nav.github}
              title={t.nav.github}
            >
              <Icon name="github" size={18} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Botón hamburguesa de las barras (home y labs). */
export function NavMenuTrigger({ className = '' }: { className?: string }) {
  const context = useContext(NavMenuContext);
  if (!context) throw new Error('NavMenuTrigger requiere NavMenuProvider');
  const { open, panelId, toggle } = context;
  const t = useT();

  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center justify-center w-[40px] h-[40px] rounded-full border-0 bg-[var(--hero-cta-bg)] text-hero-text cursor-pointer transition-colors duration-150 ease-in-out hover:bg-[var(--hero-cta-bg-hover)] ${heroFocus} ${className}`}
      aria-expanded={open}
      aria-controls={panelId}
      aria-label={open ? t.nav.close : t.nav.open}
      title={t.nav.trigger}
      onClick={(event) => toggle(event.currentTarget)}
    >
      <MenuGlyph open={open} />
    </button>
  );
}

/** Tres líneas que morfan a ✕: extremos rotan ±45° hacia el centro, la central colapsa. */
function MenuGlyph({ open }: { open: boolean }) {
  const line = `origin-center [transform-box:fill-box] transition-[translate,rotate,scale,opacity] duration-240 ${EASE_OUT}`;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <path className={`${line} ${open ? 'translate-y-[5px] rotate-45' : ''}`} d="M3 4h12" />
        <path className={`${line} ${open ? 'scale-x-0 opacity-0' : ''}`} d="M3 9h12" />
        <path className={`${line} ${open ? '-translate-y-[5px] -rotate-45' : ''}`} d="M3 14h12" />
      </g>
    </svg>
  );
}

function Arrow() {
  return (
    <svg className="block" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
