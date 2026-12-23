import { fundamentalsQuestions } from './quizBanks/fundamentals';
import { listsQuestions } from './quizBanks/lists';
import { stacksQuestions } from './quizBanks/stacks';
import { heapsQuestions } from './quizBanks/heaps';
import { graphsQuestions } from './quizBanks/graphs';
/*
 * Evaluación teórica por tema (DESIGN.md Parte XIV). Las claves de `questions`
 * son los ids de los bancos de `lib/quiz/banks/`; en las de opción múltiple,
 * la opción correcta es la que indica el banco (siempre la primera aquí: la
 * página las baraja). Las paramétricas son funciones de sus parámetros.
 */
import type { HashH2Params, HashKeyParams, HashResizeParams, HashTableParams } from '../../lib/quiz/banks/hash';
import type {
  AvlCaseParams,
  BstKeysParams,
  BstRemoveParams,
  BstSearchParams,
  MinHeightParams,
  TraversalKind,
  TraversalParams,
} from '../../lib/quiz/banks/trees';

/** Tabla en una línea: `[22 · 33 · — · …]`. */
const table = (slots: (number | null)[]) => `[${slots.map((s) => (s === null ? '—' : s)).join(' · ')}]`;
const keys = (list: number[]) => list.join(', ');

const ORDER: Record<TraversalKind, string> = {
  pre: 'preorden',
  in: 'inorden',
  post: 'postorden',
  level: 'por niveles',
};

export const quiz = {
  page: {
    main: (topic: string) => `Evaluación teórica: ${topic}`,
    wordmark: 'EVAL',
    kicker: (index: string) => `TEMA ${index} · EVALUACIÓN TEÓRICA`,
    title: 'Evaluación teórica',
    intro: (n: number, pass: number) =>
      `${n} preguntas sorteadas entre las lecciones del tema. Se corrigen al entregar y se aprueba con un ${pass} %.`,
    note: 'Autoevaluación: el resultado se guarda solo en este navegador.',
    statsKicker: 'Historial',
    best: (pct: number) => `Mejor nota: ${pct} %`,
    attempts: (n: number) => (n === 1 ? '1 intento' : `${n} intentos`),
    noAttempts: 'Sin intentos todavía',
    passedPill: 'APROBADA',
    pendingPill: 'PENDIENTE',
    questionKicker: (i: number, total: number) => `PREGUNTA ${i} / ${total}`,
    lessonRef: (index: string) => `LECCIÓN ${index}`,
    true: 'Verdadero',
    false: 'Falso',
    answered: (done: number, total: number) => `${done} / ${total} respondidas`,
    submit: 'Entregar',
    submitMissing: (n: number) =>
      n === 1 ? 'Falta 1 pregunta por responder' : `Faltan ${n} preguntas por responder`,
    resultKicker: 'Resultado',
    score: (score: number, total: number) => `${score} / ${total}`,
    percent: (pct: number) => `${pct} %`,
    passed: 'Aprobada',
    failed: 'No aprobada',
    passedNote: (pass: number) => `Superas el ${pass} %. Repite la evaluación para practicar con otras preguntas.`,
    failedNote: (pass: number) =>
      `Hace falta un ${pass} %. Repasa las lecciones de las preguntas falladas y repite la evaluación.`,
    correct: 'CORRECTA',
    wrong: 'INCORRECTA',
    yourAnswer: 'Tu respuesta',
    rightAnswer: 'Respuesta correcta',
    review: (index: string) => `Repasar la lección ${index}`,
    retry: 'Repetir con otras preguntas',
    toTopic: 'Volver al tema',
    lockedKicker: 'Evaluación bloqueada',
    lockedTitle: 'Primero, las lecciones',
    lockedBody: (missing: number, total: number) =>
      `La evaluación se desbloquea al ver las ${total} lecciones del tema. Faltan ${missing}:`,
    lockedNote: 'Una lección cuenta como vista al abrirla en este navegador.',
    lockedFirst: (index: string) => `Ir a la lección ${index}`,
    startKicker: 'Antes de empezar',
    startTitle: 'Cómo es la evaluación',
    startQuestions: (n: number, lessons: string) => `${n} preguntas sorteadas entre las lecciones ${lessons}.`,
    startTypes: 'Opción múltiple, verdadero o falso y preguntas de cálculo con datos aleatorios.',
    startAll: 'Hay que responder todas para entregar. No hay límite de tiempo.',
    startGrading: (pass: number) => `Se corrige al entregar y se aprueba con un ${pass} %.`,
    startStorage: 'El resultado se guarda solo en este navegador. Al repetir se sortean otras preguntas.',
    startContinue: 'Continuar',
    dock: 'Acciones de la evaluación',
  },
  /** Fila de la evaluación en la página del tema y en el paginador de la última lección. */
  entry: {
    index: 'EV',
    title: 'Evaluación teórica',
    summary: (n: number) => `${n} preguntas sobre todo el tema, con corrección al final.`,
    open: 'Abrir la evaluación teórica del tema',
    pagerLabel: 'Evaluación',
    lockedPill: 'BLOQUEADA',
    lockedSummary: (indexes: string[]) =>
      `Se desbloquea al ver todas las lecciones. ${indexes.length === 1 ? 'Falta' : 'Faltan'}: ${indexes.join(' · ')}.`,
  },
  questions: {
    fundamentals: fundamentalsQuestions,
    'linked-lists': listsQuestions,
    'stacks-queues': stacksQuestions,
    heaps: heapsQuestions,
    graphs: graphsQuestions,
    'hash-maps': {
      'h-01': {
        prompt: 'Con `h(k) = k mod m`, ¿por qué conviene que `m` sea primo?',
        options: [
          'Rompe los patrones de las claves que comparten divisores con `m`',
          'Garantiza que no haya colisiones',
          'Hace que calcular `h(k)` sea más rápido',
          'Permite que `α` supere 1 sin perder rendimiento',
        ],
        explanation:
          'Con `k mod m` solo cuenta el resto: si `m` comparte divisores con un patrón frecuente de las claves, esas claves se concentran en pocas casillas. Un primo rompe esos patrones, pero no evita las colisiones.',
      },
      'h-02': {
        prompt:
          'Una función hash bien elegida evita todas las colisiones aunque haya más claves posibles que casillas.',
        explanation:
          'Falso. Por el principio del palomar, si hay más claves posibles que casillas, al menos dos comparten casilla: toda tabla necesita una estrategia de resolución.',
      },
      'hp-slot': {
        prompt: (p: HashKeyParams) => `Con \`h(k) = k mod m\` y \`m = ${p.m}\`, ¿en qué casilla cae la clave ${p.key}?`,
        explanation: (p: HashKeyParams, answer: string) =>
          `\`${p.key} mod ${p.m} = ${answer}\`: el resto de dividir la clave entre la capacidad.`,
      },
      'h-03': {
        prompt: 'Con encadenamiento y un hash que reparte bien, ¿cuánto cuesta en promedio una búsqueda?',
        options: ['`O(1 + α)`', '`O(log n)`', '`O(α²)`', '`O(m)`'],
        explanation:
          'La cadena media mide `α = n/m`: hay que calcular `h(k)` (el 1) y recorrer, en promedio, una parte de la cadena (el `α`).',
      },
      'h-04': {
        prompt: 'Con encadenamiento, el factor de carga `α` puede ser mayor que 1.',
        explanation:
          'Verdadero. Las cadenas crecen sin límite, así que puede haber más claves que cubetas: la tabla no se llena, solo se vuelve más lenta.',
      },
      'h-05': {
        prompt: '¿Qué es el agrupamiento primario del sondeo lineal?',
        options: [
          'Tramos contiguos de casillas ocupadas que crecen cada vez que una clave cae en ellos',
          'Que las claves con el mismo `h(k)` siguen la misma secuencia de saltos',
          'Que la tabla se llena antes de llegar a `α = 1`',
          'Que las lápidas alargan las búsquedas',
        ],
        explanation:
          'Una clave que cae dentro de un clúster lo recorre hasta el final y lo alarga una casilla: los clústeres grandes crecen más deprisa. La misma secuencia de saltos para el mismo `h(k)` es el agrupamiento secundario.',
      },
      'h-06': {
        prompt: 'Una búsqueda con sondeo lineal se detiene al encontrar la clave o una casilla vacía.',
        explanation:
          'Verdadero. Si la clave estuviera más adelante, al insertarla se habría quedado en esa casilla vacía; por eso la casilla vacía demuestra que no está.',
      },
      'hp-linear': {
        prompt: (p: HashTableParams) =>
          `Tabla con sondeo lineal, \`m = ${p.m}\` y casillas 0…${p.m - 1} = \`${table(p.slots)}\` (— = vacía). ¿En qué casilla queda la clave ${p.key} al insertarla?`,
        explanation: (p: HashTableParams, answer: string) =>
          `\`h(${p.key}) = ${p.key % p.m}\` está ocupada; el sondeo lineal avanza de una en una, dando la vuelta al final, hasta la primera vacía: la ${answer}.`,
      },
      'hp-probes': {
        prompt: (p: HashTableParams) =>
          `Tabla con sondeo lineal, \`m = ${p.m}\` y casillas 0…${p.m - 1} = \`${table(p.slots)}\` (— = vacía). ¿Cuántos sondeos hace la inserción de ${p.key}, contando el de \`h(k)\`?`,
        explanation: (p: HashTableParams, answer: string) =>
          `Desde \`h(${p.key}) = ${p.key % p.m}\` se visitan casillas consecutivas hasta la primera vacía: ${answer} sondeos en total.`,
      },
      'h-07': {
        prompt: 'Con `m` primo, ¿cuántas casillas distintas visita la secuencia `(h(k) + i²) mod m`?',
        options: ['`⌈m/2⌉`', '`m`', '`m − 1`', '`⌊√m⌋`'],
        explanation:
          'Los cuadrados módulo un primo solo toman `⌈m/2⌉` valores distintos. Por eso el sondeo cuadrático solo garantiza hueco con `α ≤ 0,5`.',
      },
      'h-08': {
        prompt: 'El sondeo cuadrático elimina el agrupamiento secundario.',
        explanation:
          'Falso. Elimina el primario, pero dos claves con el mismo `h(k)` siguen la misma secuencia de saltos. Solo un salto que dependa de la clave (doble hash) lo elimina.',
      },
      'hp-quad': {
        prompt: (p: HashKeyParams) =>
          `Sondeo cuadrático con \`m = ${p.m}\`: ¿qué casillas visitan los sondeos \`i = 0…3\` de la clave ${p.key}?`,
        explanation: (p: HashKeyParams, answer: string) =>
          `\`h(${p.key}) = ${p.key % p.m}\` y los saltos son \`0, 1, 4, 9\` módulo ${p.m}: ${answer}.`,
      },
      'h-09': {
        prompt: 'En el doble hash, ¿por qué `h₂(k)` nunca puede valer 0?',
        options: [
          'Porque la secuencia de sondeo no avanzaría de `h(k)`',
          'Porque `0` no es un índice válido de la tabla',
          'Porque haría que `h(k)` y `h₂(k)` coincidieran',
          'Porque obligaría a redimensionar la tabla',
        ],
        explanation: 'Con salto 0, `h(k) + i · 0` es siempre la misma casilla: el sondeo se quedaría atascado.',
      },
      'h-10': {
        prompt:
          'Con `m` primo y `1 ≤ h₂(k) ≤ m − 1`, la secuencia del doble hash visita todas las casillas antes de repetirse.',
        explanation:
          'Verdadero. Cualquier salto entre 1 y `m − 1` es coprimo con un `m` primo, así que recorre las `m` casillas.',
      },
      'hp-h2': {
        prompt: (p: HashH2Params) =>
          `Doble hash con \`m = ${p.m}\` y \`h₂(k) = R − (k mod R)\`, donde \`R\` es el mayor primo menor que \`m\`. ¿Cuánto vale \`h₂(${p.key})\`?`,
        explanation: (p: HashH2Params, answer: string) =>
          `El mayor primo menor que ${p.m} es \`R = ${p.r}\`; \`h₂(${p.key}) = ${p.r} − (${p.key} mod ${p.r}) = ${answer}\`.`,
      },
      'h-11': {
        prompt: 'En direccionamiento abierto, ¿qué pasa si al borrar una clave se deja su casilla vacía?',
        options: [
          'Las búsquedas de claves que pasaron por esa casilla al insertarse pueden fallar',
          'La tabla pierde capacidad hasta redimensionarla',
          'El factor de carga deja de ser válido',
          'Nada: es la forma estándar de borrar',
        ],
        explanation:
          'La búsqueda se detiene en la primera casilla vacía. Si una clave llegó más allá pasando por esa casilla, ya no se encontraría. Por eso se deja una lápida.',
      },
      'h-12': {
        prompt: 'Las lápidas no alargan las búsquedas porque no son claves.',
        explanation:
          'Falso. No cuentan como claves, pero la búsqueda tiene que saltarlas y seguir sondeando: alargan los sondeos igual que una clave.',
      },
      'h-13': {
        prompt: '¿Qué umbral de `α` usa el sondeo cuadrático para garantizar que siempre haya hueco?',
        options: ['`0,5`', '`0,7`', '`1`', '`0,9`'],
        explanation:
          'Con `m` primo, la secuencia cuadrática visita `⌈m/2⌉` casillas: solo hay garantía si la tabla está, como mucho, medio llena.',
      },
      'h-14': {
        prompt: 'Al redimensionar, basta con copiar cada casilla al mismo índice de la tabla nueva.',
        explanation:
          'Falso. Cambia `m`, así que cambia `h(k) = k mod m`: hay que reinsertar cada clave con la función nueva.',
      },
      'h-15': {
        prompt: 'Si la capacidad se duplica al superar el umbral, ¿cuánto cuesta insertar en una tabla hash?',
        options: ['`O(1)` esperado amortizado', '`O(n)` en cada inserción', '`O(log n)` amortizado', '`O(n)` amortizado'],
        explanation:
          'Con hashing uniforme, entre dos redimensionados caben del orden de `m` inserciones baratas; el coste de reinsertar se reparte entre ellas, como en el `push` de un arreglo dinámico.',
      },
      'hp-resize': {
        prompt: (p: HashResizeParams) =>
          `Una tabla con \`m = ${p.m}\` se redimensiona a \`m′ = nextPrime(2m)\`, el primo más pequeño ≥ \`2m\`. ¿Cuál es la nueva capacidad?`,
        explanation: (p: HashResizeParams, answer: string) =>
          `\`2m = ${2 * p.m}\` y el primer primo a partir de ahí es ${answer}.`,
      },
    },
    trees: {
      't-01': {
        prompt: '¿Cuántos nodos puede tener como mucho un árbol binario de altura `h`?',
        options: ['`2^(h+1) − 1`', '`2^h`', '`2h + 1`', '`h²`'],
        explanation:
          'El nivel `d` tiene como mucho `2^d` nodos; sumando los niveles 0…h se obtiene `2^(h+1) − 1`.',
      },
      't-02': {
        prompt: 'La altura de un árbol se mide en aristas del camino más largo de la raíz a una hoja.',
        explanation: 'Verdadero. Un árbol con un solo nodo tiene altura 0.',
      },
      'tp-minheight': {
        prompt: (p: MinHeightParams) => `¿Cuál es la altura mínima de un árbol binario con ${p.n} nodos?`,
        explanation: (p: MinHeightParams, answer: string) =>
          `\`h ≥ ⌊log₂ n⌋\`, y un árbol completo la alcanza: \`⌊log₂ ${p.n}⌋ = ${answer}\`.`,
      },
      't-03': {
        prompt: '¿Qué recorrido de un BST devuelve las claves en orden creciente?',
        options: ['Inorden', 'Preorden', 'Postorden', 'Por niveles'],
        explanation:
          'Inorden visita el subárbol izquierdo (claves menores), el nodo y el derecho (mayores): exactamente el invariante del BST.',
      },
      't-04': {
        prompt: '¿Qué estructura auxiliar usa el recorrido por niveles?',
        options: ['Una cola', 'Una pila', 'Una tabla hash', 'Un heap'],
        explanation:
          'Se desencola un nodo, se visita y se encolan sus hijos: el orden FIFO da los niveles de arriba abajo. Es el BFS de grafos.',
      },
      'tp-traversal': {
        prompt: (p: TraversalParams) =>
          `Se insertan ${keys(p.keys)}, en ese orden, en un BST vacío. ¿Cuál es su recorrido ${ORDER[p.order]}?`,
        explanation: (p: TraversalParams, answer: string) =>
          `Construido el árbol, el recorrido ${ORDER[p.order]} da ${answer}.`,
      },
      't-05': {
        prompt: '¿Cuánto cuesta buscar una clave en un BST de altura `h`?',
        options: ['`O(h)`', '`O(1)`', '`O(n log n)`', '`O(log h)`'],
        explanation: 'La búsqueda baja por un único camino desde la raíz: como mucho `h + 1` comparaciones.',
      },
      't-06': {
        prompt:
          'En un BST basta con que cada nodo sea mayor que su hijo izquierdo y menor que su hijo derecho.',
        explanation:
          'Falso. El invariante vale para subárboles enteros: todas las claves del subárbol izquierdo son menores y todas las del derecho, mayores.',
      },
      'tp-height': {
        prompt: (p: BstKeysParams) =>
          `Se insertan ${keys(p.keys)}, en ese orden, en un BST vacío. ¿Qué altura tiene el árbol (en aristas)?`,
        explanation: (_p: BstKeysParams, answer: string) =>
          `Cada clave baja hasta un hueco y queda como hoja; el camino más largo de la raíz a una hoja tiene ${answer} aristas.`,
      },
      'tp-search': {
        prompt: (p: BstSearchParams) =>
          `Se insertan ${keys(p.keys)}, en ese orden, en un BST vacío. ¿Con cuántos nodos compara la búsqueda de ${p.target}?`,
        explanation: (p: BstSearchParams, answer: string) =>
          `La búsqueda baja desde la raíz y compara ${p.target} con ${answer} nodos hasta ${
            p.keys.includes(p.target) ? 'encontrarla' : 'llegar a un hueco'
          }.`,
      },
      't-07': {
        prompt: '¿Cómo se elimina de un BST un nodo con dos hijos?',
        options: [
          'Se copia en él su sucesor inorden y se elimina el sucesor',
          'Se quita junto con todo su subárbol',
          'Su hijo izquierdo ocupa siempre su lugar',
          'Se rota a la derecha hasta que sea hoja',
        ],
        explanation:
          'El sucesor (mínimo del subárbol derecho) es la clave siguiente en orden: puede ocupar el lugar sin romper el invariante.',
      },
      't-08': {
        prompt: 'El sucesor inorden de un nodo con dos hijos nunca tiene hijo izquierdo.',
        explanation:
          'Verdadero. Es el mínimo del subárbol derecho: se llega a él bajando a la izquierda hasta no poder más. Por eso eliminarlo es un caso fácil.',
      },
      'tp-remove': {
        prompt: (p: BstRemoveParams) =>
          `Se insertan ${keys(p.keys)}, en ese orden, en un BST vacío. Al eliminar ${p.target}, que tiene dos hijos, ¿qué clave ocupa su lugar?`,
        explanation: (p: BstRemoveParams, answer: string) =>
          `Lo reemplaza su sucesor inorden, el mínimo del subárbol derecho de ${p.target}: ${answer}.`,
      },
      't-09': {
        prompt: 'Si se insertan `n` claves ya ordenadas en un BST vacío, ¿qué altura tiene?',
        options: ['`n − 1`', '`⌊log₂ n⌋`', '`n / 2`', '`2 · log₂ n`'],
        explanation:
          'Cada clave va a la derecha de la anterior y el árbol degenera en una lista: `h = n − 1`, y buscar cuesta `O(n)`.',
      },
      't-10': {
        prompt: '¿Qué valores puede tomar el factor de equilibrio `bf(x)` de un nodo AVL?',
        options: ['`−1`, `0` o `+1`', 'Solo `0`', 'De `−2` a `+2`', 'Cualquiera, mientras `h = O(log n)`'],
        explanation:
          '`bf(x) = h(izq) − h(der)` debe quedar en {−1, 0, +1}; el primer nodo con `|bf| = 2` se repara con rotaciones.',
      },
      't-11': {
        prompt: 'Una inserción en un AVL necesita como mucho una reparación (rotación simple o doble).',
        explanation:
          'Verdadero. La reparación devuelve al subárbol la altura que tenía antes de insertar, así que los ancestros no cambian. Un borrado sí puede necesitar una por nivel.',
      },
      'tp-avl': {
        prompt: (p: AvlCaseParams) =>
          `Se insertan ${keys(p.keys)}, en ese orden, en un AVL vacío. ¿Qué caso de desequilibrio aparece en la raíz?`,
        explanation: (_p: AvlCaseParams, answer: string) =>
          `El camino de la raíz a la tercera clave decide el caso: ${answer}. Tras la reparación, la clave intermedia queda en la raíz.`,
      },
      't-12': {
        prompt: 'Al insertar en un árbol rojo-negro, ¿qué se hace si el padre y el tío de la clave nueva son rojos?',
        options: [
          'Recolorear: padre y tío a negro, abuelo a rojo',
          'Una rotación simple en el abuelo',
          'Dos rotaciones, como en el zigzag',
          'Nada: el árbol sigue siendo válido',
        ],
        explanation:
          'Con tío rojo basta con recolorear; el problema puede subir dos niveles. Las rotaciones son para el tío negro.',
      },
      't-13': {
        prompt: 'En un árbol rojo-negro, la clave nueva entra como hoja negra.',
        explanation:
          'Falso. Entra roja, porque una hoja roja no altera la altura negra de ningún camino; solo puede romper la regla de la raíz negra o la de no tener dos rojos seguidos.',
      },
      't-14': {
        prompt: 'En un B-tree con grado mínimo `t = 2`, ¿cuántas claves tiene un nodo que no es la raíz?',
        options: ['De 1 a 3', 'De 2 a 4', 'De 1 a 2', 'De 2 a 3'],
        explanation: '`t − 1 ≤ #claves ≤ 2t − 1`: con `t = 2`, de 1 a 3 (el árbol 2-3-4).',
      },
      't-15': {
        prompt: 'Un B-tree solo aumenta de altura cuando se divide la raíz.',
        explanation:
          'Verdadero. Las divisiones suben una clave al padre; solo al dividir la raíz aparece un nivel nuevo, por arriba, y todas las hojas siguen a la misma profundidad.',
      },
      't-16': {
        prompt: '¿Cuánto cuesta buscar una palabra `w` en un trie con `n` palabras?',
        options: ['`O(|w|)`', '`O(log n)`', '`O(n)`', '`O(n · |w|)`'],
        explanation: 'Se recorre una arista por letra, sin importar cuántas palabras haya guardadas.',
      },
      't-17': {
        prompt: 'En un trie, si existe el camino de un prefijo, ese prefijo es una palabra guardada.',
        explanation:
          'Falso. Solo lo es si el nodo final es terminal: `so` puede existir como camino de `sol` sin ser una palabra.',
      },
    },
  },
};
