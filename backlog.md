Backlog UI/UX · DS/LAB (pantalla de inicio)
Generado el 26 nov 2026 a partir de la captura (1440×900) y las reglas de DESIGN.md.
Cómo leer este backlog
• Prioridad: P0 bloquea la legibilidad o rompe un principio rector · P1 incumple una regla clara o afecta el uso · P2 pulido y consistencia · P3 opcional.
• Esfuerzo: S (≤2 h) · M (½–1 día) · L (más de 1 día).
• Método: medí los píxeles de la captura. Los contrastes son el mejor caso (el píxel más claro del texto contra el más oscuro de su entorno), así que el valor real puede ser algo menor. Lo que una captura estática no muestra (hover, foco, animación, responsive) está al final, en “Por verificar”.
• Referencias §: secciones de DESIGN.md.
Mediciones clave
• Puntos del tramado del hero: ≈#5a5a5a (≈34 % de blanco). Máximo de la regla: 18 % (§2.2).
• Texto por debajo de AA (4.5:1): kicker del hero 3.1:1 · nota inferior del hero 3.3:1 · kicker del panel 2.8:1 · etiquetas de estadísticas 2.9–3.0:1 · ceros de la matriz 1.9:1.
• Matriz: celdas de ≈83×21 px (la regla pide 28×28 cuadradas, §6.10). Lienzo: ≈375 px de alto (la regla pide ≥440 px, §4.1). Panel: ≈770 px de alto en una ventana de 900.
• Densidad del tramado: ≈21 % de píxeles encendidos en la franja del H1 y el párrafo, ≈1 % al fondo de la pantalla.
Ya cumple (no tocar)
Monocromo estricto, bordes de 1px y radios ≤3px, título de panel en sentence case con kicker mono, pestaña activa por inversión, datos en mono y prosa en display, texto principal en #ececec (no #fff), y alineación de márgenes entre header, hero y panel (24px a la izquierda, mismo borde derecho que el botón de GitHub).
Por verificar (no visible en la captura)
• Hover, foco y active de botones y pestañas (§6.2: hover invierte, active desplaza 1px).
• Comportamiento a 1280, 980 y 620px: salto de línea del H1, posición del panel respecto al texto (§4.2) y CTAs a una columna.
• Las fases LISTA y ÁRBOL: que cumplan §8 y los mismos contrastes.
• Transición entre fases ≤1.2 s y que las etiquetas mantengan contraste a mitad de transición.
• Footer de estado (§4.1): no aparece en la captura.
