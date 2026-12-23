/**
 * Recuerda el último layout de cada vista. Las vistas son inmutables, así que
 * basta con comparar el tamaño; la caché se libera con la vista.
 */
export function memoLayout<View extends object, Geometry>(
  layout: (view: View, width: number, height: number) => Geometry,
): (view: View, width: number, height: number) => Geometry {
  const cache = new WeakMap<View, { width: number; height: number; geometry: Geometry }>();
  return (view, width, height) => {
    const hit = cache.get(view);
    if (hit && hit.width === width && hit.height === height) return hit.geometry;
    const geometry = layout(view, width, height);
    cache.set(view, { width, height, geometry });
    return geometry;
  };
}
