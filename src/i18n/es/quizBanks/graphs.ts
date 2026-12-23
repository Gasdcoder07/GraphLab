import type { AdjListParams, ComplementParams, DegreeParams, GraphParams } from '../../../lib/quiz/banks/graphs';

/* Textos de la evaluación de Grafos (tema 07); claves = ids de `lib/quiz/banks/graphs.ts`. */

/** `V = {v1, …, vn}` y `E = {{v1,v2}, …}` (o arcos `(v1,v2)` en un digrafo), en mono. */
const vertices = (n: number) => `\`V = {v1, …, v${n}}\``;
const edgeSet = (p: GraphParams) => `\`E = {${p.edges.map(([u, v]) => `{v${u},v${v}}`).join(', ')}}\``;
const arcSet = (p: GraphParams) => `\`E = {${p.edges.map(([u, v]) => `(v${u},v${v})`).join(', ')}}\``;
const graph = (p: GraphParams) => `${vertices(p.n)} y ${edgeSet(p)}`;

export const graphsQuestions = {
  'g-01': {
    prompt: '¿Cuántas aristas puede tener como mucho un grafo simple con `n` vértices?',
    options: ['`n(n − 1)/2`', '`n²`', '`n(n + 1)/2`', '`n − 1`'],
    explanation:
      'En un grafo simple cada arista es un par no ordenado de vértices distintos y no se repite: hay tantas como pares, `n(n − 1)/2`. `n²` contaría pares ordenados y bucles; `n − 1` es el mínimo de un grafo conexo.',
  },
  'g-02': {
    prompt: 'En un digrafo, los arcos `(u, v)` y `(v, u)` son el mismo arco.',
    explanation:
      'Falso. En un digrafo las aristas son pares ordenados: `(u, v)` sale de `u` y entra en `v`, y `(v, u)` va en sentido contrario. Solo en un grafo no dirigido `{u, v}` y `{v, u}` coinciden.',
  },
  'g-03': {
    prompt: '¿Qué permite un multigrafo que no permite un grafo simple?',
    options: [
      'Aristas paralelas entre el mismo par de vértices y bucles `{v, v}`',
      'Aristas con dirección',
      'Vértices sin ninguna arista',
      'Ciclos',
    ],
    explanation:
      'Un multigrafo toma las aristas de un multiconjunto: puede repetir un par (aristas paralelas) y unir un vértice consigo mismo (bucle). La dirección define el digrafo, y los vértices aislados y los ciclos ya caben en un grafo simple.',
  },
  'g-04': {
    prompt: '¿Cuánto espacio ocupa la matriz de adyacencia de un grafo, aunque tenga pocas aristas?',
    options: ['`O(|V|²)`', '`O(|V| + |E|)`', '`O(|E|)`', '`O(|V| · |E|)`'],
    explanation:
      'La matriz reserva una celda por cada par de vértices, `|V| × |V|`, haya arista o no. Por eso los grafos dispersos se guardan como lista de adyacencia, que ocupa `O(|V| + |E|)`; `O(|V| · |E|)` es la matriz de incidencia.',
  },
  'g-05': {
    prompt: 'En la matriz de incidencia de un grafo no dirigido, cada columna suma 2.',
    explanation:
      'Verdadero. Cada columna es una arista: tiene un 1 en la fila de cada uno de sus dos extremos, o un 2 en la de su vértice si es un bucle. En un digrafo, con `−1` en el origen y `+1` en el destino, suma 0.',
  },
  'gp-adjlist': {
    prompt: (p: AdjListParams) =>
      `Grafo no dirigido con ${graph(p)}. ¿Cuál es la lista de adyacencia de v${p.vertex}, con los vecinos en orden de vértices?`,
    explanation: (p: AdjListParams, answer: string) =>
      `Cada arista \`{u, v}\` aparece en la lista de sus dos extremos, también las que se enuncian como \`{·, v${p.vertex}}\`: la lista de v${p.vertex} es ${answer}.`,
  },
  'g-06': {
    prompt: '¿Por qué se cumple `Σ deg(v) = 2|E|` en cualquier grafo no dirigido?',
    options: [
      'Cada arista aporta 1 al grado de cada uno de sus dos extremos',
      'Todos los vértices tienen grado par',
      'La matriz de adyacencia guarda cada arista dos veces',
      'Los bucles no cuentan en el grado',
    ],
    explanation:
      'Al sumar los grados, cada arista se cuenta una vez por cada extremo, es decir, dos veces; un bucle aporta 2 a su único vértice. Los grados no tienen por qué ser pares: lo es su suma.',
  },
  'g-07': {
    prompt: 'Un grafo puede tener exactamente tres vértices de grado impar.',
    explanation:
      'Falso. `Σ deg(v) = 2|E|` es par, y una suma de enteros es par solo si tiene un número par de sumandos impares: los vértices de grado impar siempre son un número par.',
  },
  'gp-indeg': {
    prompt: (p: DegreeParams) =>
      `Digrafo con ${vertices(p.n)} y arcos ${arcSet(p)}. ¿Qué grados tiene v${p.vertex}, escritos \`−deg⁻ +deg⁺\` como en el laboratorio?`,
    explanation: (p: DegreeParams, answer: string) =>
      `\`deg⁻(v${p.vertex})\` cuenta los arcos \`(·, v${p.vertex})\`, que entran, y \`deg⁺(v${p.vertex})\` los arcos \`(v${p.vertex}, ·)\`, que salen: ${answer}.`,
  },
  'g-08': {
    prompt: '¿Por qué BFS calcula la distancia en aristas desde el origen a cada vértice?',
    options: [
      'La cola FIFO saca todos los vértices a distancia `k` antes que cualquiera a distancia `k + 1`',
      'Explora primero los vecinos de menor grado',
      'Retrocede al agotar los vecinos de cada vértice',
      'Examina cada arista una sola vez',
    ],
    explanation:
      'Los vértices entran en la cola por capas: cuando sale uno a distancia `k`, sus vecinos nuevos quedan detrás de toda la capa `k`. Retroceder al agotar los vecinos es lo que hace DFS.',
  },
  'g-09': {
    prompt: 'En el árbol BFS, el camino desde el origen hasta `v` es un camino más corto en número de aristas.',
    explanation:
      'Verdadero. Cada vértice se descubre desde uno de la capa anterior, así que `d(v) = d(padre(v)) + 1` y el camino del árbol mide exactamente `d(v)`, la distancia mínima.',
  },
  'gp-bfs': {
    prompt: (p: GraphParams) =>
      `Grafo no dirigido con ${graph(p)}. ¿En qué orden visita BFS los vértices desde v1, explorando los vecinos en orden de vértices?`,
    explanation: (_p: GraphParams, answer: string) =>
      `La cola saca primero a v1 y encola sus vecinos en orden; después cada vértice desencolado encola los vecinos aún no descubiertos. El orden de descubrimiento es ${answer}.`,
  },
  'g-10': {
    prompt: 'En un DFS desde un origen, ¿qué vértice termina el último?',
    options: [
      'El origen',
      'El último vértice descubierto',
      'El vértice de mayor grado',
      'El vértice más lejano del origen',
    ],
    explanation:
      'El origen es el primero en entrar en la pila y solo sale cuando se han agotado todos los vértices alcanzables: tiene `d = 1` y el `f` más alto, y su intervalo contiene a todos los demás.',
  },
  'g-11': {
    prompt:
      'En un DFS, el intervalo `[d(v), f(v)]` de un descendiente `v` de `u` puede solaparse solo en parte con `[d(u), f(u)]`.',
    explanation:
      'Falso. Por el teorema del paréntesis, dos intervalos o están anidados o son disjuntos: `v` empieza y termina mientras `u` sigue en la pila, así que `[d(v), f(v)]` queda dentro de `[d(u), f(u)]`.',
  },
  'gp-dfs': {
    prompt: (p: GraphParams) =>
      `Grafo no dirigido con ${graph(p)}. ¿En qué orden descubre DFS los vértices desde v1, explorando los vecinos en orden de vértices?`,
    explanation: (_p: GraphParams, answer: string) =>
      `DFS baja siempre al primer vecino aún no descubierto del vértice en la cima de la pila y solo retrocede cuando se agotan: el orden de descubrimiento es ${answer}.`,
  },
  'g-12': {
    prompt: '¿Cuántas aristas tiene como mínimo un grafo conexo con `n` vértices?',
    options: ['`n − 1`', '`n`', '`n(n − 1)/2`', '`⌈n/2⌉`'],
    explanation:
      'Cada arista une como mucho dos componentes en una, y se parte de `n` componentes: hacen falta `n − 1` aristas para llegar a una. Con exactamente `n − 1`, el grafo conexo es un árbol.',
  },
  'g-13': {
    prompt: 'Un vértice aislado forma una componente conexa por sí solo.',
    explanation:
      'Verdadero. Las componentes son las clases de la relación «hay un camino entre u y v», que es reflexiva: un vértice sin aristas solo está relacionado consigo mismo y forma su propia clase.',
  },
  'gp-components': {
    prompt: (p: GraphParams) => `Grafo no dirigido con ${graph(p)}. ¿Cuántas componentes conexas tiene?`,
    explanation: (_p: GraphParams, answer: string) =>
      `Un recorrido desde cada vértice aún no visitado cubre una componente entera; cada vértice aislado cuenta como una. En total, ${answer}.`,
  },
  'g-14': {
    prompt: '¿Cuántas aristas tiene el bipartito completo `Kₘ,ₙ`?',
    options: ['`m · n`', '`m + n`', '`(m + n)(m + n − 1)/2`', '`m · n / 2`'],
    explanation:
      'Cada uno de los `m` vértices de `V₁` se une con cada uno de los `n` de `V₂`, y no hay aristas dentro de cada parte: `m · n`. `(m + n)(m + n − 1)/2` son las aristas de `Kₘ₊ₙ`.',
  },
  'g-15': {
    prompt: 'Un grafo es bipartito si y solo si no tiene ciclos de longitud impar.',
    explanation:
      'Verdadero. Un ciclo alterna entre `V₁` y `V₂`, así que en un bipartito todos los ciclos son pares; y si no hay ciclos impares, colorear por paridad de la distancia BFS da una bipartición válida.',
  },
  'gp-complement': {
    prompt: (p: ComplementParams) =>
      `Un grafo simple \`G\` tiene \`|V| = ${p.n}\` y \`|E| = ${p.m}\`. ¿Cuántas aristas tiene su complemento \`Ḡ\`?`,
    explanation: (p: ComplementParams, answer: string) =>
      `\`Ḡ\` une exactamente los pares que \`G\` no une: \`|E(Ḡ)| = n(n − 1)/2 − |E(G)| = ${(p.n * (p.n - 1)) / 2} − ${p.m} = ${answer}\`.`,
  },
  'g-16': {
    prompt: 'Si la parte con aristas de un grafo es conexa, ¿cuándo tiene un circuito de Euler?',
    options: [
      'Cuando todos sus vértices tienen grado par',
      'Cuando tiene exactamente dos vértices de grado impar',
      'Cuando todos sus vértices tienen el mismo grado',
      'Siempre, por ser conexo',
    ],
    explanation:
      'Cada paso por un vértice consume dos aristas, una para entrar y otra para salir; en un recorrido cerrado eso incluye al inicio. Con exactamente dos impares solo hay camino abierto, que empieza y termina en ellos.',
  },
  'g-17': {
    prompt: 'Un grafo conexo con cuatro vértices de grado impar admite un camino de Euler.',
    explanation:
      'Falso. En un camino de Euler solo el inicio y el final pueden tener grado impar; con más de dos vértices impares no hay ni camino ni circuito.',
  },
  'gp-euler': {
    prompt: (p: GraphParams) =>
      `Grafo no dirigido con ${graph(p)}. Admite un camino de Euler abierto: ¿qué dos vértices son su inicio y su final?`,
    explanation: (_p: GraphParams, answer: string) =>
      `Solo el inicio y el final de un camino abierto quedan con grado impar; los vértices de grado impar son ${answer}, y todos los demás tienen grado par.`,
  },
};
