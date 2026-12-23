/** Fuente contrastada de una lección. Sin idioma: título y autoría en su lengua original. */
export interface LessonSource {
  /** Título de la obra o de la página. */
  title: string;
  /** Autoría o institución (`CLRS`, `MIT 6.006`, `NIST DADS`…). */
  by: string;
  /** Localizador neutro: `§ 11.4`, `pp. 1–3`. */
  at?: string;
  url: string;
}

export interface LessonRefs {
  /** Índices (`1.4`) de lecciones anteriores en las que se apoya; se enlazan en «Lo que ya viste». */
  builds: string[];
  sources: LessonSource[];
}
