import type { LessonTheory } from '../lessons';

export const hash: Record<string, LessonTheory> = {
  'funcion-hash': {
    lead: 'Una tabla hash guarda cada clave en una casilla calculada a partir de la propia clave. Si el cálculo es O(1), las claves se reparten bien y la tabla no está demasiado llena, buscar, insertar y eliminar cuestan O(1) en promedio.',
    recall:
      'Un arreglo da acceso directo si se conoce el índice (1.3). Aquí el índice no se conoce de antemano: se calcula a partir de la clave.',
    sections: [
      {
        title: 'De la clave a la casilla',
        body: [
          'Una función hash `h` transforma la clave en un índice de `0` a `m − 1`, donde `m` es la capacidad de la tabla. La tabla es un arreglo: con el índice, el acceso es directo.',
          'El método de la división, `h(k) = k mod m`, es el más simple y es el que usa el laboratorio. Con claves negativas toma el resto no negativo: `h(−3) = 8` si `m = 11`.',
        ],
        code: ['h(k) = k mod m', '', 'h(13) = 13 mod 11 = 2', 'h(22) = 22 mod 11 = 0', 'h(33) = 33 mod 11 = 0   ← colisión con 22'],
      },
      {
        title: 'Por qué m primo',
        body: [
          'Las claves reales suelen seguir patrones. Con `m = 20`, los múltiplos de 10 solo caen en las casillas 0 y 10; con `m = 16`, `k mod m` solo mira los 4 bits bajos.',
          'Un `m` primo no comparte divisores con esos saltos (salvo que sean múltiplos de `m`), así que las claves recorren toda la tabla. Conviene además que no esté cerca de una potencia de 2 o de 10.',
        ],
      },
      {
        title: 'Colisiones',
        body: [
          'Dos claves distintas con el mismo `h(k)` colisionan. Si hay más claves posibles que casillas, ninguna función puede evitar que algunas compartan casilla (principio del palomar), así que toda tabla hash necesita una estrategia para resolverlas: encadenamiento (4.2) o direccionamiento abierto (4.3–4.5).',
        ],
      },
    ],
    tryIt: [
      'El laboratorio tiene preparado `Insertar` con la clave 13: ejecútalo y mira el chip de fórmula, `h(13) = 13 mod 11 = 2`.',
      'Inserta 55: `55 mod 11 = 0`, así que se encadena tras 22, 33 y 44, que ya colisionaban.',
      'Abre `Representaciones` → `Distribución` y comprueba cuántas cubetas siguen vacías mientras otras acumulan claves.',
    ],
  },
  encadenamiento: {
    lead: 'Con encadenamiento cada casilla (cubeta) guarda una lista enlazada con todas las claves que caen en ella. Una colisión ya no es un problema: la clave se añade a la lista.',
    recall:
      'Cada cubeta es una lista simple (2.2) con su búsqueda lineal (2.3). La diferencia: en lugar de una lista larga hay `m` listas cortas, y `h(k)` (4.1) dice cuál recorrer.',
    sections: [
      {
        title: 'Operaciones',
        body: [
          'Las tres operaciones calculan `h(k)` y trabajan solo sobre la cadena `T[h(k)]`. Insertar la recorre antes de enlazar, para no duplicar la clave.',
        ],
        code: ['insertar(k): si no está, enlazar al final', 'buscar(k):   recorrer hasta k o NULL', 'eliminar(k): desenlazar k de T[h(k)]'],
      },
      {
        title: 'Coste 1 + α',
        body: [
          'El factor de carga `α = n/m` (`n` claves, `m` cubetas) es la longitud media de una cadena. Para acotar el coste se supone hashing uniforme simple: cada clave cae en cualquier cubeta con la misma probabilidad, sin depender de las demás.',
          'Con esa hipótesis, una búsqueda sin éxito recorre en promedio `α` nodos y una con éxito unos `1 + α/2`. Sumando el cálculo de `h(k)`, el coste esperado es `O(1 + α)`: constante si `α` está acotado.',
          'Es un promedio, no una garantía. En el peor caso todas las claves caen en la misma cubeta y la tabla se convierte en una lista: `O(n)`.',
        ],
      },
      {
        title: 'α puede superar 1',
        body: [
          'Las cadenas crecen sin límite, así que la tabla no se llena: solo se vuelve más lenta. Por eso conviene redimensionar cuando `α` pasa de un umbral: el laboratorio avisa si `α > 1`, pero no redimensiona solo.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Buscar` con la clave 27: `h(27) = 5` y la búsqueda recorre la cadena 5 → 16 → 27, con tres comparaciones.',
      'Busca 38: también cae en la cubeta 5, recorre la cadena entera y termina sin éxito.',
      'En `Análisis`, el coste medido con éxito (1,86) supera al esperado (1,32): esta semilla amontona las claves en las cubetas 0 y 5, contra la hipótesis de uniformidad.',
    ],
  },
  'sondeo-lineal': {
    lead: 'En direccionamiento abierto no hay listas: todas las claves viven en el propio arreglo. Si la casilla `h(k)` está ocupada se prueba otra según una secuencia de sondeo, y la más simple es la lineal.',
    recall:
      'La función `h` y las colisiones son las de 4.1, pero ya no hay cadenas. Se avanza por el arreglo dando la vuelta con `mod m`, como en la cola circular (3.4).',
    sections: [
      {
        title: 'Secuencia de sondeo',
        body: [
          'El sondeo `i` (con `i = 0, 1, 2…`) visita `(h(k) + i) mod m`: la casilla de partida y después las siguientes, dando la vuelta al final. Insertar ocupa la primera casilla libre que encuentra; buscar termina en la clave, en una casilla vacía o tras `m` sondeos.',
        ],
        code: [
          'h(k, i) = (h(k) + i) mod m',
          '',
          'h(55, 0) = 0   ocupada (22)',
          'h(55, 1) = 1   ocupada (33)',
          'h(55, 2) = 2   ocupada (44)',
          'h(55, 3) = 3   libre → 55',
        ],
      },
      {
        title: 'Agrupamiento primario',
        body: [
          'Las claves que colisionan forman tramos contiguos de casillas ocupadas (clústeres). Una clave que cae dentro de un clúster tiene que recorrerlo hasta el final y lo alarga una casilla: los clústeres grandes crecen más deprisa que los pequeños.',
          'A cambio, el sondeo lineal recorre memoria contigua y aprovecha muy bien la caché.',
        ],
      },
      {
        title: 'Coste esperado',
        body: [
          'Aquí `α = n/m` es la fracción de casillas ocupadas y nunca pasa de 1. Si `h` reparte uniformemente, Knuth estima `½(1 + 1/(1 − α))` sondeos con éxito y `½(1 + 1/(1 − α)²)` sin éxito o al insertar.',
          'El segundo crece con el cuadrado porque hay que llegar al final del clúster. Por encima de `α ≈ 0,7` el coste se dispara.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la clave 55: `h(55) = 0` y recorre el clúster 0–2 hasta la casilla 3, con cuatro sondeos.',
      'Activa `Clústeres` en la cabecera: el clúster 0–3 queda a una sola casilla del de 5–7.',
      'Fíjate en `α`: con 8 claves en 11 casillas supera 0,7 y `Análisis` recomienda redimensionar.',
    ],
  },
  'sondeo-cuadratico': {
    lead: 'El sondeo cuadrático salta cada vez más lejos desde `h(k)`: 1, 4, 9… casillas. Así las claves que colisionan no forman tramos contiguos.',
    recall:
      'El sondeo lineal (4.3) avanza de una en una y forma clústeres. Aquí solo cambia la secuencia: el salto es `i²` en lugar de `i`.',
    sections: [
      {
        title: 'Secuencia',
        body: [
          'Los saltos crecen, de modo que una clave que cae al principio de un tramo ocupado sale de él enseguida: desaparece el agrupamiento primario.',
        ],
        code: ['h(k, i) = (h(k) + i²) mod m', '', 'h(55, i) para i = 0…5:  0, 1, 4, 9, 5, 3', 'ocupadas hasta i = 4; la casilla 3 está libre'],
      },
      {
        title: 'Agrupamiento secundario',
        body: [
          'Dos claves con el mismo `h(k)` siguen exactamente la misma secuencia de saltos, así que compiten por las mismas casillas. Es un efecto menor que el primario, pero existe: solo lo elimina un salto que dependa de la clave (4.5).',
        ],
      },
      {
        title: 'La condición α ≤ 0,5',
        body: [
          'La secuencia `i² mod m` no recorre todas las casillas: con `m` primo mayor que 2 visita exactamente `⌈m/2⌉` distintas, porque `i` y `m − i` llevan a la misma.',
          'Si las casillas ocupadas son menos que esas `⌈m/2⌉` (`α ≤ 0,5`), alguna de la secuencia está libre. Por encima de ese umbral la inserción puede fallar aunque queden huecos.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la clave 55 y sigue los saltos 0 → 1 → 4 → 9 → 5 → 3 con `Sondeos` activado.',
      'Mira `Análisis`: la tabla ya tiene `α > 0,5`, el umbral de esta estrategia.',
      'Inserta 66, que también parte de 0: repite los saltos de 55 y nunca visita las casillas libres 2, 7 y 8, así que la inserción falla.',
    ],
  },
  'doble-hash': {
    lead: 'El doble hash usa una segunda función para decidir el tamaño del salto. Dos claves que colisionan en `h(k)` casi nunca comparten también el salto, así que siguen caminos distintos.',
    recall:
      'El sondeo cuadrático (4.4) evita los clústeres primarios, pero dos claves con el mismo `h(k)` repiten los saltos. Aquí el salto depende también de la clave.',
    sections: [
      {
        title: 'Secuencia',
        body: [
          '`h₂` nunca vale 0, porque entonces la secuencia no avanzaría. Además debe ser coprimo con `m`: si comparten un divisor, la secuencia vuelve al inicio sin recorrer toda la tabla.',
          'Con `m` primo, cualquier salto entre 1 y `m − 1` cumple ambas cosas y visita las `m` casillas. El laboratorio toma como `R` el mayor primo menor que `m`.',
        ],
        code: [
          'h(k, i) = (h(k) + i · h₂(k)) mod m',
          'h₂(k)   = R − (k mod R),  R primo < m',
          '',
          'm = 11, R = 7',
          'h(66) = 0,  h₂(66) = 7 − (66 mod 7) = 4',
          'h(66, i):  0, 4, 8',
        ],
      },
      {
        title: 'Coste esperado',
        body: [
          'Como el salto depende de la clave, la tabla se comporta casi como con hashing uniforme, donde cada clave tendría una permutación al azar como secuencia de sondeo.',
          'Bajo esa hipótesis ideal se esperan como mucho `1/(1 − α)` sondeos sin éxito y `(1/α) · ln(1/(1 − α))` con éxito. El precio real es evaluar un segundo hash en cada operación.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la clave 66: el chip muestra `h₂(66) = 4` y la secuencia 0 → 4 → 8, con tres sondeos.',
      'Inserta 55, que también parte de 0: como `h₂(55) = 1`, sigue otro camino y ocupa la casilla 1.',
      'Compara: con sondeo lineal, 66 habría necesitado cuatro sondeos sobre la misma semilla.',
    ],
  },
  'borrado-lapidas': {
    lead: 'En direccionamiento abierto no se puede vaciar sin más la casilla de una clave borrada: rompería la secuencia de sondeo de las claves que pasaron por ella. En su lugar se deja una lápida.',
    recall:
      'En una lista se elimina puenteando el nodo (2.3). Aquí no hay enlaces: la secuencia de sondeo (4.3) es el único camino hasta cada clave.',
    sections: [
      {
        title: 'El problema',
        body: [
          'La búsqueda se detiene en la primera casilla vacía. Si 44 llegó a la casilla 2 pasando por 0 y 1, y la casilla 1 se vacía, una búsqueda de 44 pararía en 1 y concluiría que no está.',
        ],
      },
      {
        title: 'Lápidas',
        body: [
          'Borrar marca la casilla como lápida. La búsqueda la salta y sigue sondeando; la inserción puede reutilizar la primera lápida del camino, después de sondear hasta una casilla vacía para comprobar que la clave no está más adelante.',
        ],
        code: ['vacía    → buscar se detiene', 'ocupada  → comparar y seguir', 'lápida   → buscar sigue; insertar puede reutilizarla'],
      },
      {
        title: 'Coste oculto',
        body: [
          'Las lápidas no cuentan en `n` ni en `α = n/m`, pero alargan los sondeos igual que una clave. Una tabla con `α` bajo puede ser lenta si tiene muchas.',
          'Tras muchos borrados conviene reconstruirla: el redimensionado (4.7) reinserta solo las claves vivas y descarta las lápidas.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Eliminar` con la clave 33: la casilla 1 queda como lápida.',
      'Busca 44: la búsqueda pasa por 0, salta la lápida de 1 y la encuentra en 2.',
      'Inserta 55: sondea 0, 1, 2 y 3; al hallar vacía la 3 sabe que 55 no está y lo guarda en la lápida de la casilla 1.',
    ],
  },
  'factor-carga': {
    lead: 'El factor de carga `α = n/m` mide lo llena que está la tabla y decide su coste. Cuando supera un umbral se crea una tabla más grande y se reinsertan todas las claves.',
    recall:
      'Es la duplicación del arreglo dinámico (1.4), aplicada al `α` de las cadenas (4.2) y del sondeo. La diferencia: no se copia, se reinserta, y así desaparecen las lápidas (4.6).',
    sections: [
      {
        title: 'α y sondeos esperados',
        body: [
          'El coste no crece de forma lineal con `α`: se dispara al acercarse a 1. Por eso cada estrategia fija un umbral; el laboratorio usa 1 con encadenamiento, 0,7 con sondeo lineal y doble hash, y 0,5 con sondeo cuadrático.',
          'La tabla compara las fórmulas de 4.3 y 4.5: son valores esperados con hashing uniforme, no medidas de una tabla concreta.',
        ],
        table: {
          head: ['α', 'Lineal · éxito', 'Lineal · fallo', 'Doble · fallo'],
          rows: [
            ['0,25', '1,17', '1,39', '1,33'],
            ['0,50', '1,50', '2,50', '2,00'],
            ['0,70', '2,17', '6,06', '3,33'],
            ['0,90', '5,50', '50,50', '10,00'],
          ],
        },
      },
      {
        title: 'Redimensionar',
        body: [
          'Se elige una capacidad nueva `m′` (en el laboratorio, el primo más pequeño ≥ `2m`) y se reinsertan todas las claves. Como cambia `m`, cambia `h(k)`: no se puede copiar casilla a casilla, hay que recalcular la posición de cada clave. Cuesta `O(n + m)` y las lápidas desaparecen.',
        ],
        code: ['m′ = nextPrime(2m)', 'para cada clave k de T:', '    insertar k en T′ con h(k) = k mod m′'],
      },
      {
        title: 'Coste amortizado',
        body: [
          'Como `m` se duplica, entre dos redimensionados caben del orden de `m` inserciones baratas, y el coste `O(n + m)` de reinsertar se reparte entre ellas.',
          'Con hashing uniforme, insertar cuesta así `O(1)` esperado amortizado, como el `push` de un arreglo dinámico (1.4). El laboratorio no redimensiona solo: se pide con `Redimensionar`.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Redimensionar`: `m` pasa de 11 a 23 y las 6 claves se reinsertan una a una con el nuevo `h(k)`.',
      'En `Análisis`, `α` baja de 0,55 a 0,26 y los sondeos esperados sin éxito, de 2,92 a 1,42.',
      'Pulsa `Deshacer` e inserta dos claves nuevas: con 8 de 11, `α` supera 0,7 y `Análisis` avisa de que conviene redimensionar.',
    ],
  },
};
