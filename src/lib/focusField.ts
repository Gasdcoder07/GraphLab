/**
 * Enfoca el campo tras cargarle un valor desde el lienzo. En táctil no: abriría
 * el teclado y taparía el lienzo (DESIGN.md VI.12).
 */
export function focusField(field: HTMLElement | null): void {
  if (!window.matchMedia('(pointer: coarse)').matches) field?.focus();
}
