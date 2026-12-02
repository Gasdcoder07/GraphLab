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
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import type { LabId } from '../data/labs';
import { localizeLabs } from '../data/labs';
import { useT } from '../prefs/PrefsProvider';
import { heroFocus, heroHeadline, heroLabel, heroMeta } from '../styles/ui';
import { StatusPill } from './ui/StatusPill';
import { PrefsControls } from './ui/PrefsControls';

/**
 * Menú de laboratorios (DESIGN.md §VI.9): drawer lateral derecho con la lista
 * de `data/labs.ts`. El drawer vive en `App.tsx` (por encima del router), así
 * que su animación de cierre sobrevive al cambio de ruta; cada barra solo
 * renderiza el botón `NavMenuTrigger`.
 */

export type NavCurrent = 'home' | LabId;

interface NavMenuContextValue {
  open: boolean;
  panelId: string;
  toggle: (trigger: HTMLElement) => void;
}

const NavMenuContext = createContext<NavMenuContextValue | null>(null);

/* Curva compartida con `animate-lab-swap` (tailwind.css). */
const EASE_OUT = 'ease-[cubic-bezier(0.22,1,0.36,1)]';

const ROW =
  `grid grid-cols-[28px_minmax(0,1fr)_auto_16px] items-center gap-[12px] w-full px-[16px] py-[14px] rounded-[16px] no-underline text-left ${heroFocus} ` +
  'transition-[background-color,opacity,translate] max-[620px]:min-h-[44px]';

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
  const LABS = useMemo(() => localizeLabs(t), [t]);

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
        className={`absolute right-0 top-0 flex flex-col w-[min(380px,100vw)] h-dvh overflow-y-auto border-l border-hero-line bg-hero-ink text-hero-text pointer-events-auto transition-transform will-change-transform ${
          open ? `translate-x-0 duration-320 ${EASE_OUT}` : 'translate-x-full duration-220 ease-in'
        }`}
      >
        <div
          className="absolute inset-x-0 top-0 h-[60vh] bg-[image:var(--hero-bg)] pointer-events-none [mask-image:linear-gradient(to_bottom,#000_30%,transparent)]"
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-3 px-[22px] pt-[20px] pb-[16px] border-b border-hero-line max-[620px]:px-[18px]">
          <div>
            <span className={heroLabel}>{t.nav.kicker}</span>
            <h2 id={titleId} className={`${heroHeadline} mt-[8px] text-[26px]`}>
              {t.nav.title}
            </h2>
          </div>
          <button
            type="button"
            className={`inline-flex items-center justify-center w-[40px] h-[40px] rounded-full border-0 bg-[var(--hero-cta-bg)] text-hero-text cursor-pointer transition-colors duration-150 ease-in-out hover:bg-[var(--hero-cta-bg-hover)] ${heroFocus}`}
            onClick={onClose}
            aria-label={t.nav.close}
          >
            <MenuGlyph open />
          </button>
        </div>

        <nav className="relative flex flex-col gap-[6px] px-[12px] py-[14px]" aria-label={t.nav.title}>
          {LABS.map((lab, index) => {
            const isCurrent = current === lab.id;
            const enabled = lab.status === 'active' && Boolean(lab.href);
            const style = { '--i': index } as CSSProperties;
            /* Stagger al abrir; al cerrar, sin retardo. */
            const motion = open
              ? `opacity-100 translate-x-0 duration-320 ${EASE_OUT} [transition-delay:calc(var(--i)*40ms+80ms)] motion-reduce:[transition-delay:0ms]`
              : 'opacity-0 translate-x-[12px] duration-150 ease-in';

            const body = (
              <>
                <span className="font-mono text-[11px] font-medium tracking-[0.08em] tabular-nums text-hero-accent">
                  {lab.index}
                </span>
                <span className="flex flex-col gap-[3px] min-w-0">
                  <span className="text-[15px] font-medium tracking-[-0.01em] text-hero-text">{lab.name}</span>
                  <span className={`${heroMeta} text-[10px] overflow-hidden text-ellipsis`}>{lab.domain}</span>
                </span>
                <StatusPill active={lab.status === 'active'}>{t.status[lab.status]}</StatusPill>
                <span
                  className={`text-hero-accent transition-transform duration-150 ease-in-out ${
                    enabled ? 'group-hover:translate-x-[2px]' : 'invisible'
                  }`}
                  aria-hidden="true"
                >
                  <Arrow />
                </span>
              </>
            );

            if (!enabled) {
              return (
                <span
                  key={lab.id}
                  style={style}
                  className={`${ROW} opacity-35 cursor-not-allowed ${open ? `duration-320 ${EASE_OUT} [transition-delay:calc(var(--i)*40ms+80ms)] motion-reduce:[transition-delay:0ms]` : 'translate-x-[12px] duration-150'} bg-[var(--hero-block-bg)]`}
                  aria-disabled="true"
                  title={t.nav.disabled}
                >
                  {body}
                </span>
              );
            }

            return (
              <a
                key={lab.id}
                href={lab.href}
                style={style}
                aria-current={isCurrent ? 'page' : undefined}
                className={`group ${ROW} ${motion} ${
                  isCurrent
                    ? 'bg-[var(--hero-block-bg-active)]'
                    : 'bg-[var(--hero-block-bg)] hover:bg-[var(--hero-block-bg-hover)]'
                }`}
                onClick={(event) => {
                  if (isCurrent) {
                    event.preventDefault();
                    onClose();
                  }
                }}
              >
                {body}
              </a>
            );
          })}
        </nav>

        <div className="relative mt-auto flex items-center justify-between gap-3 px-[22px] py-[16px] border-t border-hero-line max-[620px]:px-[18px]">
          <PrefsControls />
        </div>

        <div className="relative flex items-center justify-between gap-3 px-[22px] py-[18px] border-t border-hero-line max-[620px]:px-[18px]">
          <a
            href="#/"
            aria-current={current === 'home' ? 'page' : undefined}
            className={`group inline-flex items-center gap-[6px] text-[14px] no-underline rounded-[4px] transition-colors duration-150 ease-in-out ${heroFocus} ${
              current === 'home' ? 'text-hero-text' : 'text-hero-secondary hover:text-hero-text'
            }`}
            onClick={(event) => {
              if (current === 'home') {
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
            className={`text-[14px] text-hero-secondary no-underline rounded-[4px] transition-colors duration-150 ease-in-out hover:text-hero-text ${heroFocus}`}
          >
            GitHub
          </a>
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
