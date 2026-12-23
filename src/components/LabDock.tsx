import { useCallback, useRef, useState } from 'react';
import { guideView, type GuideStop, type LabView } from '../lib/labGuide';
import { useT } from '../prefs/PrefsProvider';
import { heroFocus, heroSegmentActive, heroSegmentNormal } from '../styles/ui';

const VIEWS: LabView[] = ['context', 'lab', 'analysis'];

/**
 * Vista del laboratorio con una sola columna (≤980px, DESIGN.md VI.12): el lab
 * libre abre en el laboratorio; una lección, en la teoría. En escritorio no
 * tiene efecto: se ven las tres zonas.
 */
export function useLabView(lesson: boolean) {
  const [view, setView] = useState<LabView>(lesson ? 'context' : 'lab');
  const viewRef = useRef(view);
  /** Vista previa a la guía, para volver a ella al cerrarla. */
  const beforeGuide = useRef<LabView | null>(null);

  const show = useCallback((next: LabView) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const selectView = useCallback(
    (next: LabView) => {
      beforeGuide.current = null;
      show(next);
      window.scrollTo({ top: 0 });
    },
    [show],
  );

  const onGuideStop = useCallback(
    (stop: GuideStop | null) => {
      if (stop) {
        beforeGuide.current ??= viewRef.current;
        show(guideView(stop));
      } else if (beforeGuide.current) {
        show(beforeGuide.current);
        beforeGuide.current = null;
      }
    },
    [show],
  );

  return { view, selectView, onGuideStop };
}

interface LabDockProps {
  view: LabView;
  onView: (view: LabView) => void;
  lesson: boolean;
}

/** Barra fija al pie que elige la vista del laboratorio (≤980px). Va al final de la página: reserva su propio alto. */
export function LabDock({ view, onView, lesson }: LabDockProps) {
  const td = useT().labDock;
  return (
    <>
      <div className="shrink-0 h-[calc(60px+env(safe-area-inset-bottom))] min-[981px]:hidden" aria-hidden="true" />
      <nav
        aria-label={td.label}
        className="fixed inset-x-0 bottom-0 z-30 px-[12px] pt-[8px] pb-[max(8px,env(safe-area-inset-bottom))] bg-[var(--hero-header-bg)] backdrop-blur-[14px] border-t border-hero-line min-[981px]:hidden"
      >
        <div className="grid grid-cols-3 gap-[4px] w-full max-w-[560px] mx-auto">
          {VIEWS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => onView(id)}
              className={`h-[44px] min-w-0 px-[8px] rounded-full border-0 text-[13px] font-medium truncate cursor-pointer transition-colors duration-150 ease-in-out ${heroFocus} ${
                view === id ? heroSegmentActive : heroSegmentNormal
              }`}
            >
              {id === 'context' && lesson ? td.theory : td[id]}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
