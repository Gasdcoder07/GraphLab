import type { LessonTheory } from '../lessons';

export const graphs: Record<string, LessonTheory> = {
  definiciones: {
    lead: 'Un grafo `G = (V, E)` es un conjunto de vértices `V` y un conjunto de aristas `E` que los conectan. Modela cualquier relación entre pares: redes, mapas, dependencias.',
    recall: 'En las listas (2.1) y los árboles (5.1) ya uniste nodos con enlaces, con reglas estrictas sobre quién apunta a quién. Un grafo quita esas reglas: cualquier vértice puede unirse con cualquiera.',
    sections: [
      {
        title: 'Grafo simple',
        body: [
          'Cada arista es un par no ordenado `{u, v}` de vértices distintos, y entre dos vértices hay como mucho una arista. Con `n` vértices caben como mucho `n(n − 1)/2` aristas.',
          '`|V|` es el número de vértices y `|E|` el de aristas.',
        ],
        code: [
          'G = (V, E)',
          'V = {v1, v2, v3, v4, v5}',
          'E = {{v1,v2}, {v2,v3}, {v3,v4}, {v4,v1},',
          '     {v1,v5}, {v2,v5}, {v3,v5}}',
          '|V| = 5,  |E| = 7',
        ],
      },
      {
        title: 'Multigrafo y digrafo',
        body: [
          'Los nombres cambian entre libros: algunos reservan «multigrafo» para las aristas paralelas y llaman pseudografo al que además admite bucles. El laboratorio usa multigrafo para los dos casos.',
        ],
        table: {
          head: ['Tipo', 'Aristas', 'Permite'],
          rows: [
            ['simple', 'pares {u, v}, u ≠ v', 'una arista por par'],
            ['multigrafo', 'multiconjunto de pares', 'paralelas y bucles {v, v}'],
            ['digrafo', 'pares ordenados (u, v)', 'dirección: (u, v) ≠ (v, u)'],
          ],
        },
      },
      {
        title: 'Vocabulario',
        body: [
          'Dos vértices son adyacentes si una arista los une; esa arista incide en ambos.',
          'Un camino es una sucesión de vértices en la que cada par consecutivo está unido por una arista. Es simple si no repite vértices; en un digrafo sigue el sentido de los arcos.',
          'Un ciclo es un camino que vuelve al inicio sin repetir aristas. Es simple si el único vértice repetido es el de inicio y final.',
        ],
      },
    ],
    tryIt: [
      'Cuenta los vértices y las aristas del lienzo y compáralos con `Análisis`: `|V| = 5` y `|E| = 7`.',
      'Elige la herramienta `Arista` y haz clic dos veces en el mismo vértice: aparece un bucle y `Grafo simple` pasa a `No · multigrafo`.',
      'Activa `Dirigido` en la cabecera: las mismas aristas pasan a ser pares ordenados con flecha.',
    ],
  },
  representaciones: {
    lead: 'Para trabajar con un grafo, un programa tiene que guardarlo en memoria. Las tres representaciones clásicas son la matriz de adyacencia, la matriz de incidencia y la lista de adyacencia.',
    recall: 'Una matriz es un arreglo con dos índices (1.3) y la lista de adyacencia, un arreglo de listas enlazadas (2.1). Lo nuevo es elegir según cuántas aristas haya y qué se vaya a preguntar.',
    sections: [
      {
        title: 'Matriz de adyacencia A',
        body: [
          'Matriz `|V| × |V|` en la que `A[i][j]` es el número de aristas de `vᵢ` a `vⱼ`. En un grafo no dirigido es simétrica; en el laboratorio, un bucle cuenta 1 en la diagonal.',
          'Responde «¿están unidos u y v?» en `O(1)`, porque basta leer una celda. Ocupa `O(|V|²)` aunque haya pocas aristas, porque reserva sitio para todos los pares.',
        ],
      },
      {
        title: 'Matriz de incidencia M',
        body: [
          'Matriz `|V| × |E|`, con una columna por arista: `1` en las filas de sus dos extremos, o `2` si es un bucle. Cada columna suma 2.',
          'En un digrafo pone `−1` en el origen y `+1` en el destino, y la columna suma 0; algunos libros usan los signos al revés. Un bucle dirigido queda a 0: M no puede registrarlo.',
          'Para hallar los vecinos de `v` hay que mirar toda su fila y, en cada columna no nula, buscar el otro extremo.',
        ],
      },
      {
        title: 'Lista de adyacencia',
        body: [
          'Un arreglo con una lista por vértice: sus vecinos (en un digrafo, sus sucesores). Hay una entrada por arco y dos por arista no dirigida, así que ocupa `O(|V| + |E|)`.',
          'Recorre los vecinos de `v` en `O(deg(v))`, que es lo que necesitan BFS y DFS. Conviene en grafos dispersos, con `|E|` muy por debajo de `|V|²`; la matriz, en grafos densos.',
        ],
        table: {
          head: ['Representación', 'Espacio', '¿u ~ v?', 'Vecinos de v'],
          rows: [
            ['adyacencia A', 'O(|V|²)', 'O(1)', 'O(|V|)'],
            ['incidencia M', 'O(|V| · |E|)', 'O(|E|)', 'O(|E| + |V| · deg(v))'],
            ['lista', 'O(|V| + |E|)', 'O(deg(u))', 'O(deg(v))'],
          ],
        },
      },
    ],
    tryIt: [
      'Abre `Representaciones` en la barra de herramientas: la pestaña `A · Adyacencia` muestra la matriz simétrica de este grafo.',
      'Haz clic en una celda a 0 fuera de la diagonal para añadir una arista y pasa a `M · Incidencia`: tiene una columna nueva.',
      'Pasa a `L · Lista`: cada arista no dirigida aparece dos veces, una en la lista de cada extremo.',
    ],
  },
  grados: {
    lead: 'El grado de un vértice cuenta las aristas que inciden en él. Al sumar los grados de todos los vértices aparece una de las identidades más útiles de la teoría de grafos.',
    recall: 'En la lista de adyacencia (7.2), la longitud de la lista de `v` cuenta sus vecinos. El grado pone nombre a esa cuenta y la suma sobre todo el grafo.',
    sections: [
      {
        title: 'Lema del apretón de manos',
        body: [
          'Cada arista aporta 1 al grado de cada uno de sus dos extremos, así que al sumar los grados se cuenta exactamente dos veces.',
          'Un bucle aporta 2 a su único vértice, aunque en la lista del laboratorio aparezca una sola vez.',
          'Como la suma es par, el número de vértices de grado impar también lo es: una cantidad impar de impares daría una suma impar.',
        ],
        code: [
          'Σ deg(v) = 2|E|',
        ],
      },
      {
        title: 'Grados en un digrafo',
        body: [
          'El grado de entrada `deg⁻` cuenta los arcos que llegan; el de salida `deg⁺`, los que salen. Cada arco cuenta una vez en cada suma, y un bucle, una vez en cada grado de su vértice.',
          'Un vértice con `deg⁻ = 0` es una fuente; uno con `deg⁺ = 0`, un sumidero.',
        ],
        code: [
          'deg⁻(v) = arcos que entran en v',
          'deg⁺(v) = arcos que salen de v',
          'Σ deg⁻(v) = Σ deg⁺(v) = |E|',
        ],
      },
    ],
    tryIt: [
      'Con `Grados` activado, cada vértice muestra `−entrada +salida`: v1 tiene `−1 +2`.',
      'Suma las entradas y las salidas: las dos dan 7, el número de arcos.',
      'Desactiva `Dirigido`: cada vértice muestra ahora `deg`, la suma da 14 = 2 · 7 y `Análisis` confirma el lema.',
    ],
  },
  bfs: {
    lead: 'El recorrido en anchura (BFS) explora el grafo por capas: primero el origen, después sus vecinos, después los vecinos de estos. Calcula la distancia en aristas desde el origen hasta cada vértice alcanzable.',
    recall: 'Es el recorrido por niveles de un árbol (5.2), con una cola (3.3). En un grafo puede haber varios caminos hasta un mismo vértice, así que hay que marcar lo ya descubierto.',
    sections: [
      {
        title: 'Algoritmo',
        body: [
          'La cola solo mezcla vértices a distancia `k` y `k + 1`, en ese orden. Por eso todos los de distancia `k` salen antes que cualquiera a distancia `k + 1`.',
        ],
        code: [
          'para cada v: d(v) = ∞',
          'd(s) = 0; cola = [s]',
          'mientras la cola no esté vacía:',
          '    u = desencolar()',
          '    para cada vecino v de u:',
          '        si d(v) = ∞:',
          '            d(v) = d(u) + 1; padre(v) = u',
          '            encolar(v)',
        ],
      },
      {
        title: 'Árbol BFS y distancias',
        body: [
          'Las aristas por las que se descubre cada vértice forman el árbol BFS. Su camino desde `s` hasta `v` es un camino más corto en número de aristas, y `d(v)` es su longitud.',
          'Esto solo vale sin pesos. Si cada arista tiene un coste distinto, el camino con menos aristas puede no ser el más barato y hace falta otro algoritmo, como Dijkstra.',
          'Un vértice no alcanzable desde `s` se queda con `d = ∞`.',
        ],
      },
      {
        title: 'Coste',
        body: [
          'Con lista de adyacencia, cada vértice entra como mucho una vez en la cola y su lista se recorre una vez. Cada arista se mira como mucho dos veces: `O(|V| + |E|)`.',
          'Con matriz de adyacencia, hallar los vecinos de cada vértice exige leer su fila entera: `O(|V|²)`.',
        ],
      },
    ],
    tryIt: [
      'Pulsa `Recorrer desde` con origen v1 y avanza con `→`: los vértices salen por el frente de la cola y los nuevos entran por el final.',
      'El orden de visita es v1, v2, v4, v5, v3: v3 es el único a distancia 2.',
      'Al terminar, las aristas gruesas forman el árbol BFS y cada vértice muestra su `d`.',
    ],
  },
  dfs: {
    lead: 'El recorrido en profundidad (DFS) avanza hacia un vértice nuevo siempre que puede y solo retrocede cuando se agotan los vecinos. Registra cuándo descubre y cuándo termina cada vértice.',
    recall: 'Como BFS (7.4), marca lo descubierto. Lo que cambia es que avanza con una pila (3.1), igual que el preorden de un árbol (5.2).',
    sections: [
      {
        title: 'Algoritmo',
        body: [
          'Aquí `d` es el tiempo de descubrimiento, no la distancia de BFS; `f` es el tiempo en que se termina.',
          'La versión recursiva usa la pila de llamadas. El laboratorio guarda una pila explícita y recuerda por qué vecino va cada vértice.',
          'Apilar de golpe todos los vecinos no reproduce el mismo recorrido ni los mismos tiempos.',
        ],
        code: [
          'tiempo = 0        // una sola vez',
          'dfs(u):',
          '    tiempo += 1; d(u) = tiempo',
          '    para cada vecino v de u:',
          '        si v no está descubierto:',
          '            padre(v) = u; dfs(v)',
          '    tiempo += 1; f(u) = tiempo',
        ],
      },
      {
        title: 'Tiempos y paréntesis',
        body: [
          'Los intervalos `[d(v), f(v)]` de dos vértices o están anidados o son disjuntos (teorema del paréntesis), porque la pila saca antes lo que entró después.',
          '`v` desciende de `u` en el árbol DFS si y solo si su intervalo está dentro del de `u`.',
        ],
      },
      {
        title: 'Clases de aristas',
        body: [
          'El estado del vecino al examinar una arista dice de qué clase es. En grafos no dirigidos solo hay aristas de árbol y de retroceso.',
          'Hay un ciclo si y solo si aparece una arista de retroceso, sin contar la que se usó para llegar. El laboratorio solo marca las de árbol.',
        ],
        table: {
          head: ['Clase', 'Va hacia'],
          rows: [
            ['árbol', 'un vértice nuevo'],
            ['retroceso', 'un ancestro aún en la pila'],
            ['avance', 'un descendiente ya terminado'],
            ['cruce', 'un vértice terminado que no desciende de él'],
          ],
        },
      },
      {
        title: 'Coste y usos',
        body: [
          'Cuesta `O(|V| + |E|)` con lista y `O(|V|²)` con matriz, por la misma razón que BFS.',
          'Sirve para detectar ciclos, ordenar topológicamente un digrafo sin ciclos (cada arco apunta hacia delante) y hallar componentes fuertemente conexas (7.6).',
          'También localiza puentes y puntos de articulación: aristas y vértices cuya eliminación desconecta el grafo.',
        ],
      },
    ],
    tryIt: [
      'Pulsa `Recorrer desde` con origen v1: el recorrido baja v1 → v2 → v3 → v4 antes de retroceder.',
      'Al terminar, los vértices muestran `d/f`: v4 es `4/5`, y v1, el primero en empezar, es el último en terminar, con `1/10`.',
      'Comprueba el teorema del paréntesis: `[4, 5]` (v4) y `[6, 7]` (v5) son disjuntos y los dos caben en `[3, 8]` (v3).',
    ],
  },
  conexidad: {
    lead: 'Un grafo no dirigido es conexo si hay un camino entre cada par de vértices. Si no lo es, se descompone en componentes conexas: sus trozos conexos maximales.',
    recall: 'BFS y DFS (7.4, 7.5) se detienen cuando no queda nada alcanzable desde el origen. En un grafo no dirigido, ese conjunto es justo una componente.',
    sections: [
      {
        title: 'Componentes',
        body: [
          'La relación «hay un camino entre u y v» es de equivalencia: cada vértice se alcanza a sí mismo, los caminos se pueden invertir y se pueden encadenar.',
          'Sus clases son las componentes conexas. Un vértice aislado forma una por sí solo.',
        ],
      },
      {
        title: 'Cómo contarlas',
        body: [
          'Un recorrido desde `v` visita exactamente la componente de `v`. Repetirlo desde cada vértice aún no visitado cuenta las componentes en `O(|V| + |E|)` en total.',
        ],
        code: [
          'componentes = 0',
          'para cada v sin visitar:',
          '    componentes += 1',
          '    BFS o DFS desde v',
        ],
      },
      {
        title: 'En un digrafo',
        body: [
          'La dirección separa dos nociones. Un ciclo dirigido es fuertemente conexo; la cadena `v1 → v2 → v3` es solo débilmente conexa.',
          'El laboratorio cuenta en un digrafo las componentes débiles. Un recorrido que respete las flechas puede no alcanzar toda la componente débil.',
        ],
        table: {
          head: ['Conexidad', 'Exige'],
          rows: [
            ['débil', 'ser conexo al ignorar las direcciones'],
            ['fuerte', 'camino de u a v y de v a u, para todo par'],
          ],
        },
      },
      {
        title: 'Cota de aristas',
        body: [
          'Cada arista une como mucho dos componentes en una. Para pasar de `n` componentes a una hacen falta al menos `n − 1` aristas.',
          'Un grafo conexo con exactamente `n − 1` es un árbol: conexo y sin ciclos (el de 5.1 es un árbol con raíz). Con `k` componentes hay al menos `n − k` aristas.',
        ],
      },
    ],
    tryIt: [
      'Mira `Conectividad` en `Análisis`: `Disconexo · 3 comp.`, que son un triángulo, una arista y un vértice aislado.',
      'Ejecuta un BFS desde v1: recorre el triángulo y deja 3 vértices sin alcanzar.',
      'Con la herramienta `Arista`, une el triángulo con v4 y después v5 con v6: el grafo pasa a ser conexo.',
    ],
  },
  'grafos-especiales': {
    lead: 'Algunas familias de grafos aparecen tan a menudo que tienen nombre propio. Conocer sus propiedades permite reconocerlas y razonar sobre ellas sin recorrerlas.',
    recall: 'El máximo `n(n − 1)/2` de un grafo simple (7.1) lo alcanza el grafo completo. Las capas de BFS (7.4) sirven además para decidir si un grafo es bipartito.',
    sections: [
      {
        title: 'Completo Kₙ',
        body: [
          'Cada par de vértices distintos está unido por una arista. Es el grafo simple con más aristas posibles para `n` vértices.',
          'Es regular: todos sus vértices tienen el mismo grado.',
        ],
        code: [
          'deg(v) = n − 1   (regular)',
          '|E(Kₙ)| = n(n − 1)/2',
        ],
      },
      {
        title: 'Bipartito Kₘ,ₙ',
        body: [
          'Un grafo es bipartito si sus vértices se pueden repartir en `V₁` y `V₂` sin aristas dentro de cada parte. Equivale a no tener ciclos de longitud impar.',
          'Cada arista cambia de parte, así que un ciclo solo se cierra tras un número par. Sin ciclos impares, basta repartir por la paridad de `d(v)` en un BFS de cada componente.',
          'En el bipartito completo `Kₘ,ₙ`, con `|V₁| = m` y `|V₂| = n`, cada vértice de `V₁` se une con todos los de `V₂`: `|E| = m · n`.',
        ],
      },
      {
        title: 'Complemento Ḡ',
        body: [
          'El complemento `Ḡ` de un grafo simple `G` tiene los mismos vértices y une exactamente los pares distintos que `G` no une.',
          'Entre los dos suman todos los pares: `|E(G)| + |E(Ḡ)| = n(n − 1)/2`. El complemento de `Kₙ` es el grafo sin aristas.',
        ],
      },
    ],
    tryIt: [
      'Mira `Análisis`: `Completo` indica `Sí · K_5`, cada vértice tiene grado 4 y hay 10 aristas.',
      'Pulsa `Complemento Ḡ`: no queda ninguna arista. Vuelve con `Volver a G`.',
      'Mira `Bipartito`: `No · ciclo impar`, porque cualquier terna de vértices de K₅ forma un triángulo.',
    ],
  },
  euler: {
    lead: 'Un camino de Euler recorre todas las aristas exactamente una vez; si termina donde empezó, es un circuito. Euler estudió en 1735 los puentes de Königsberg y vio que la clave está en los grados.',
    recall: 'El apretón de manos (7.3) garantiza que los vértices impares van en número par, y las componentes (7.6) dicen si las aristas forman una sola pieza.',
    sections: [
      {
        title: 'Criterio',
        body: [
          'Los vértices aislados no cuentan: lo que debe ser conexo es la parte del grafo que tiene aristas. Si las aristas quedan en dos o más componentes, no hay camino ni circuito.',
          'En un camino abierto, los dos vértices impares son el inicio y el final.',
        ],
        table: {
          head: ['Existe', 'Condición (parte con aristas conexa)'],
          rows: [
            ['circuito de Euler', 'todos los vértices de grado par'],
            ['camino de Euler abierto', 'exactamente dos vértices de grado impar'],
            ['ninguno', 'más de dos vértices de grado impar'],
          ],
        },
      },
      {
        title: 'Por qué los grados',
        body: [
          'Cada vez que el recorrido pasa por un vértice, entra por una arista y sale por otra: consume dos. Si es cerrado, todos los grados deben ser pares; en uno abierto, solo el inicio y el final quedan impares.',
          'Eso prueba que la condición es necesaria. Que además basta lo muestra la construcción de Hierholzer, publicada en 1873.',
        ],
      },
      {
        title: 'Algoritmo de Hierholzer',
        body: [
          'Sigue aristas sin usar hasta cerrar un ciclo. Mientras queden aristas, abre otro desde un vértice ya visitado y lo empalma.',
          'Para un camino abierto, se empieza en uno de los dos vértices impares.',
          'Cuesta `O(|V| + |E|)` si se marcan las aristas usadas y cada vértice recuerda por dónde va en su lista.',
        ],
      },
      {
        title: 'En un digrafo',
        body: [
          'La parte con arcos debe ser conexa al ignorar las direcciones. El laboratorio no evalúa este caso: muestra `N/A · digrafo`.',
        ],
        table: {
          head: ['Existe', 'Condición'],
          rows: [
            ['circuito', 'deg⁻ = deg⁺ en todos los vértices'],
            ['camino abierto', 'inicio con deg⁺ − deg⁻ = 1, final con deg⁻ − deg⁺ = 1, resto iguales'],
          ],
        },
      },
    ],
    tryIt: [
      'Mira `Trayectoria de Euler` en `Análisis`: el octaedro tiene 6 vértices de grado 4, así que admite un circuito.',
      'Con la herramienta `Eliminar`, quita una arista: sus dos extremos pasan a grado 3 y el estado cambia a `Camino de Euler`.',
      'Quita otra arista que no comparta extremos con la anterior: con cuatro vértices impares ya no hay camino de Euler.',
    ],
  },
};
