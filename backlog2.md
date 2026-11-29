Los items están agrupados por épica. La prioridad va de P1 (alta) a P3 (baja), y las dependencias se indican en cada item.

Épica A: Limpieza de la pantalla

Son cambios rápidos que dejan la home más sencilla antes de rediseñar.

DSL-01 · Eliminar chips bajo los botones del hero (P1)

Quitar las dos filas de etiquetas debajo de "Abrir laboratorio de grafos" y "Ver método".
Criterio: el hero solo tiene título, párrafo y dos botones.

DSL-02 · Eliminar la franja de estadísticas (P1)

Quitar el bloque Módulos / Activos / Diseño / Énfasis.
Criterio: no queda rastro de la franja y el espaciado vertical entre el hero y el selector se reajusta.

DSL-03 · Eliminar la ficha "Módulo seleccionado" (P1)

Quitar la tarjeta "03 / Ficha" con descripción, lista de features y botón "Abrir laboratorio".
Criterio: la sección inferior contiene solo el selector de laboratorio.
Nota: el acceso al laboratorio sigue en el botón del hero y en la fila activa del selector.

DSL-04 · Retirar controles y datos del panel espécimen actual (P1)

Quitar las pestañas Grafo/Lista/Árbol, el botón Pausar, las métricas (Nodos, Enlaces, Costo), el diagrama de lista con HEAD/TAIL y la leyenda.
Criterio: el panel queda sin controles ni datos. Es la base para DSL-07.
Épica B: Layout del hero

DSL-05 · Alinear el bloque de texto a la izquierda (P1)

Mover título, descripción y botones al margen izquierdo, alineados con el logo.
Criterio: el borde izquierdo del texto coincide con el del logo y del selector, sin hueco vacío a la izquierda.

DSL-06 · Reequilibrar el hero tras la limpieza (P2)

Ajustar columnas, alturas y espaciado entre el texto y la escena derecha.
Dependencias: DSL-04, DSL-05.
Criterio: el hero se ve balanceado en escritorio, tablet y móvil.
Épica C: Escena 3D del hero (lado derecho)

DSL-07 · Reemplazar el panel espécimen por un contenedor de escena (P1)

Quitar el marco pesado y dejar un lienzo limpio, con solo la etiqueta "01 / Espécimen" y el nombre de la estructura activa.
Dependencias: DSL-04.

DSL-08 · Modelo 3D de las tres estructuras (P1)

Representar grafo, lista y árbol con nodos y aristas en 3D, con profundidad real y rotación suave o parallax leve.
Criterio: cada estructura se reconoce a simple vista y se ve nítida.

DSL-09 · Morphing continuo entre estructuras (P1)

Los mismos nodos se reubican y reconectan: grafo → lista → árbol → grafo.
Dependencias: DSL-08.
Criterio: no hay cortes ni cambios de escena, y las transiciones se sienten naturales.

DSL-10 · Dithering en la transición (P2)

Durante el morphing, aplicar un tramado de puntos (ordenado o Bayer) vía shader de post-proceso. Fuera de la transición, el render queda limpio.
Dependencias: DSL-09.
Criterio: el dithering aparece y se disipa sin parpadeos.

DSL-11 · Estética limpia y coherente con DESIGN.md (P2)

Monocromo, sin decoración extra y con poco texto sobre la escena.
Dependencias: DSL-08.

DSL-12 · Ciclo automático e interacción (P3)

La escena rota sola entre estructuras. Opcional: reacción al cursor o al scroll.
Dependencias: DSL-09.
Épica D: Calidad

DSL-13 · Accesibilidad y reduced motion (P2)

Respetar prefers-reduced-motion (escena estática o transición simple) y añadir un texto alternativo que describa la estructura activa.

DSL-14 · Rendimiento y fallback móvil (P2)

Limitar la resolución del render, pausar la escena cuando no esté visible y ofrecer un fallback estático si falla WebGL.
Criterio: animación fluida en un móvil de gama media.
