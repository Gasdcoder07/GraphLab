/* Textos de la evaluación de Fundamentos (tema 01); claves = ids de `lib/quiz/banks/fundamentals.ts`. */
import {
  polyText,
  type AddressParams,
  type DominantParams,
  type GrowthParams,
  type LoopParams,
  type ShiftParams,
} from '../../../lib/quiz/banks/fundamentals';

const list = (values: number[]) => values.join(', ');

export const fundamentalsQuestions = {
  'f-01': {
    prompt: '¿Qué describe un tipo abstracto de datos (TAD)?',
    options: [
      'Los valores y las operaciones permitidas, sin decir cómo se guardan',
      'La representación en memoria y el coste de cada operación',
      'El lenguaje de programación en que se implementa la estructura',
      'El algoritmo concreto de cada operación, paso a paso',
    ],
    explanation:
      'El TAD es el contrato: qué operaciones hay y qué prometen (una pila, `push`, `pop` y `peek` con disciplina LIFO). La representación y los costes los fija la implementación.',
  },
  'f-02': {
    prompt: 'Un mismo TAD puede tener implementaciones con costes distintos para la misma operación.',
    explanation:
      'Verdadero. Un diccionario sobre tabla hash busca en `O(1)` esperado y sobre un BST equilibrado en `O(log n)`: el contrato es el mismo, la representación cambia el coste.',
  },
  'f-03': {
    prompt: '¿Por qué separar el TAD de su implementación?',
    options: [
      'Quien usa el TAD solo depende del contrato y puede cambiar de implementación sin tocar su código',
      'Porque así todas las operaciones cuestan `O(1)`',
      'Porque la implementación no influye en el rendimiento',
      'Porque cada TAD admite una sola implementación correcta',
    ],
    explanation:
      'El código cliente solo llama a las operaciones del contrato. Por eso se puede sustituir la implementación (por ejemplo, una pila sobre lista por una sobre arreglo) para abaratar las operaciones frecuentes sin reescribirlo.',
  },
  'f-04': {
    prompt: '¿Qué afirma `f(n) = O(g(n))`?',
    options: [
      'Que a partir de cierto `n₀`, `f(n) ≤ c·g(n)` para alguna constante `c`',
      'Que `f(n) = g(n)` para todo `n`',
      'Que a partir de cierto `n₀`, `f(n) ≥ c·g(n)` para alguna constante `c`',
      'Que `f(n)` y `g(n)` coinciden salvo por un término constante',
    ],
    explanation:
      '`O` es una cota superior asintótica: desde algún `n₀`, `f` no supera a `g` multiplicada por una constante. La cota inferior es `Ω` y la ajustada, `Θ`.',
  },
  'f-05': {
    prompt: 'Si una operación cuesta `O(1)` amortizado, cada ejecución individual cuesta `O(1)`.',
    explanation:
      'Falso. El coste amortizado reparte el total de una secuencia entre sus operaciones: alguna puede costar `O(n)` (un `push` que hace crecer el arreglo) siempre que la secuencia de `n` operaciones sume `O(n)`.',
  },
  'f-06': {
    prompt: '¿Cuántas comparaciones hace, en el peor caso, buscar un valor en una lista de `n` elementos?',
    options: ['`n`', '`1`', '`n / 2`', '`log₂ n`'],
    explanation:
      'En el peor caso el valor no está (o está el último): hay que comparar los `n` elementos. `1` es el mejor caso (está el primero). El promedio, con el valor presente en una posición equiprobable, es `(n + 1) / 2`.',
  },
  'fp-loop': {
    prompt: (p: LoopParams) =>
      p.kind === 'rect'
        ? `Con \`n = ${p.n}\` y \`m = ${p.m}\`, ¿cuántas veces se ejecuta \`op()\` en \`para i = 0 … n−1: para j = 0 … m−1: op()\`?`
        : `Con \`n = ${p.n}\`, ¿cuántas veces se ejecuta \`op()\` en \`para i = 0 … n−1: para j = i+1 … n−1: op()\`?`,
    explanation: (p: LoopParams, answer: string) =>
      p.kind === 'rect'
        ? `El bucle interno da \`m = ${p.m}\` vueltas por cada una de las \`n = ${p.n}\` del externo: \`${p.n} · ${p.m} = ${answer}\`.`
        : `El bucle interno da \`n − 1 − i\` vueltas: \`${p.n - 1} + ${p.n - 2} + … + 0 = n(n − 1)/2 = ${answer}\`, uno por cada par \`i < j\`. Sigue siendo \`O(n²)\`.`,
  },
  'fp-dominant': {
    prompt: (p: DominantParams) => `¿Qué orden de crecimiento tiene \`f(n) = ${polyText(p.terms)}\`?`,
    explanation: (_p: DominantParams, answer: string) =>
      `Decide el término que crece más deprisa, aunque tenga el coeficiente más pequeño: los coeficientes son constantes y los demás términos quedan por debajo para \`n\` grande. \`f(n) = ${answer}\`.`,
  },
  'f-07': {
    prompt: '¿Por qué leer `A[i]` en un arreglo cuesta `O(1)` sea cual sea `i`?',
    options: [
      'La memoria es contigua: la dirección es `base + i·s`, una suma y un producto',
      'El arreglo guarda un puntero a cada elemento',
      'Se recorre el arreglo desde el principio, pero muy deprisa',
      'Los elementos están ordenados y se busca por bisección',
    ],
    explanation:
      'Como los elementos ocupan un bloque contiguo y todos miden `s` bytes, la dirección de `A[i]` se calcula directamente; no hay que recorrer los anteriores.',
  },
  'f-08': {
    prompt: 'En un arreglo estático con capacidad libre, insertar al final no desplaza ningún elemento.',
    explanation:
      'Verdadero. Se escribe en `A[n]` y se incrementa `n`: `O(1)`. Solo insertar en medio obliga a desplazar a la derecha los elementos que quedan detrás.',
  },
  'fp-address': {
    prompt: (p: AddressParams) =>
      `Un arreglo empieza en la dirección ${p.base} y cada elemento ocupa ${p.size} bytes. ¿En qué dirección está \`A[${p.index}]\`?`,
    explanation: (p: AddressParams, answer: string) =>
      `\`dir(A[i]) = base + i·s = ${p.base} + ${p.index}·${p.size} = ${answer}\`. Los índices empiezan en 0, así que \`A[${p.index}]\` tiene ${p.index} elementos delante.`,
  },
  'fp-shift': {
    prompt: (p: ShiftParams) =>
      `Un arreglo estático de capacidad \`m = ${p.m}\` guarda \`[${list(p.values)}]\` en \`A[0 … ${p.values.length - 1}]\`. ¿Cuántos elementos hay que desplazar para insertar un valor en la posición ${p.index}?`,
    explanation: (p: ShiftParams, answer: string) =>
      `Hay que abrir hueco moviendo una casilla a la derecha \`A[${p.index} … ${p.values.length - 1}]\`, empezando por el último: \`n − i = ${p.values.length} − ${p.index} = ${answer}\`.`,
  },
  'f-09': {
    prompt: '¿Por qué un arreglo dinámico crece multiplicando su capacidad (×2) y no sumando una cantidad fija (`m + 10`)?',
    options: [
      'Con un incremento fijo las copias suman `O(n²)`; con ×2 suman menos de `2n`',
      'Porque reservar memoria en potencias de 2 es obligatorio',
      'Porque con ×2 nunca hay que copiar elementos',
      'Porque un incremento fijo desperdicia más memoria libre',
    ],
    explanation:
      'Con ×2 y capacidad inicial 1 se copian `1 + 2 + 4 + …` elementos, menos de `2n` en total, y `push` cuesta `O(1)` amortizado. Sumando 10 se crece cada 10 pushes y cada copia es más larga: el total es cuadrático.',
  },
  'f-10': {
    prompt: 'En un arreglo dinámico con crecimiento ×2, cada `push` cuesta `O(1)` en el peor caso.',
    explanation:
      'Falso. El `push` que encuentra el arreglo lleno copia los `n` elementos: `O(n)`. Lo que es `O(1)` es el coste amortizado sobre una secuencia de pushes.',
  },
  'fp-capacity': {
    prompt: (p: GrowthParams) =>
      `Un arreglo dinámico vacío con capacidad inicial ${p.initial} duplica su capacidad cuando se llena. ¿Qué capacidad tiene tras ${p.n} pushes?`,
    explanation: (p: GrowthParams, answer: string) =>
      `La capacidad se duplica desde ${p.initial} solo cuando \`n = m\`: es la primera de la serie ${p.initial}, ${p.initial * 2}, ${p.initial * 4}, … que da cabida a ${p.n} elementos, ${answer}.`,
  },
  'fp-copies': {
    prompt: (p: GrowthParams) =>
      `Un arreglo dinámico vacío con capacidad inicial ${p.initial} duplica su capacidad cuando se llena. ¿Cuántos elementos se copian en total durante ${p.n} pushes?`,
    explanation: (p: GrowthParams, answer: string) =>
      `Cada crecimiento copia tantos elementos como la capacidad que se llenó (${p.initial}, ${p.initial * 2}, …). Sumando los crecimientos hasta ${p.n} elementos: ${answer} copias, siempre menos de \`2n\`.`,
  },
  'f-11': {
    prompt: '¿Qué ocurre al desreferenciar un puntero `NULL`?',
    options: [
      'Es un error: `NULL` no apunta a ningún dato, hay que comprobarlo antes',
      'Se obtiene el valor 0',
      'Se accede al primer elemento de la estructura',
      'Se reserva un nodo nuevo automáticamente',
    ],
    explanation:
      '`NULL` marca la ausencia de dato (fin de lista, hijo vacío, estructura vacía). Seguirlo no lleva a ninguna casilla válida, por eso cada recorrido comprueba `p ≠ NULL` antes de usar `*p`.',
  },
  'f-12': {
    prompt: 'En una estructura enlazada, acceder al elemento `i` cuesta `O(1)`, igual que en un arreglo.',
    explanation:
      'Falso. Sin direcciones contiguas no hay aritmética que lleve al elemento `i`: hay que seguir `i` punteros desde el primero, `O(i)`.',
  },
  'f-13': {
    prompt: '¿Qué ventaja tiene una estructura enlazada frente a un arreglo?',
    options: [
      'Con la posición ya localizada, insertar o eliminar solo reasigna punteros, en `O(1)`',
      'Mejor localidad de caché',
      'Menos memoria por elemento',
      'Acceso directo al elemento `i`',
    ],
    explanation:
      'Enlazar o desenlazar un nodo no mueve los demás datos. A cambio, cada nodo gasta un puntero extra, el acceso por posición es `O(i)` y los nodos dispersos aprovechan peor la caché.',
  },
  'f-14': {
    prompt: 'En lenguajes como Java o Python, las variables de objeto son referencias: punteros sin aritmética.',
    explanation:
      'Verdadero. La variable guarda dónde está el objeto, no el objeto: asignarla a otra copia la referencia y ambas ven los mismos cambios. Lo que no permiten es sumar a la dirección.',
  },
};
