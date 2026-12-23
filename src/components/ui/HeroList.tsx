/** Piezas del registro hero compartidas por la página de tema y las lecciones (DESIGN.md Parte XI). */

/** Lista numerada `01 02 …` (patrón de la ficha de la home). */
export function NumberedList({ items }: { items: string[] }) {
  return (
    <ul className="m-0 p-0 list-none flex flex-col gap-[8px]">
      {items.map((item, i) => (
        <li key={item} className="grid grid-cols-[28px_minmax(0,1fr)] text-[14px] leading-[1.5] text-hero-secondary">
          <span className="font-mono text-[11px] leading-[1.9] text-hero-faint tabular-nums">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Flecha → (16 px por defecto); girada 180° para «anterior». */
export function HeroArrow({ back = false, size = 16 }: { back?: boolean; size?: number }) {
  return (
    <svg
      className={`block ${back ? 'rotate-180' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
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
