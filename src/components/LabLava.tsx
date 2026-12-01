/**
 * Fondo ambiental «lava» de los laboratorios (DESIGN.md §VI.1).
 * Manchas radiales en `--lab-lava` que derivan despacio en la capa más
 * profunda: tras el radial `--hero-bg` y bajo cabecera, tarjetas y footer.
 * Solo CSS (`.lab-lava` en base.css); estático con prefers-reduced-motion.
 */
export function LabLava() {
  return (
    <div className="lab-lava" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
