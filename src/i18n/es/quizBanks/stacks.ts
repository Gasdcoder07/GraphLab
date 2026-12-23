import type {
  BracketParams,
  PostfixParams,
  RingOpsParams,
  RingParams,
  SeqOp,
  StackGrowParams,
  StackSeqParams,
} from '../../../lib/quiz/banks/stacks';

/* Textos de la evaluación de Pilas y colas (tema 03); claves = ids de `lib/quiz/banks/stacks.ts`. */

export const opsText = (ops: SeqOp[]): string => ops.map((o) => `${o.op}(${o.value ?? ''})`).join(' · ');

const dequeues = (ops: SeqOp[]): number => ops.filter((o) => o.op === 'dequeue').length;

export const stacksQuestions = {
  's-01': {
    prompt: 'En una pila implementada sobre una lista simple, ¿dónde se coloca el tope?',
    options: [
      'En `head`: apilar inserta al inicio y desapilar borra el primer nodo',
      'En `tail`: apilar enlaza tras el último y desapilar borra el último',
      'En el nodo central, para equilibrar los recorridos',
      'Da igual: las dos posiciones cuestan `O(1)` en una lista simple',
    ],
    explanation:
      'Insertar y borrar en `head` no recorre la lista, así que `push` y `pop` son `O(1)`. En `tail`, borrar el último obliga a recorrer la lista simple para encontrar el penúltimo.',
  },
  's-02': {
    prompt: 'Tras `push(1) · push(2) · push(3)`, `pop()` devuelve el 1 porque fue el primero en entrar.',
    explanation:
      'Falso. Una pila es LIFO: sale el último que entró, el 3. Devolver el primero en entrar es el comportamiento de una cola (FIFO).',
  },
  'sp-top': {
    prompt: (p: StackSeqParams) =>
      `Sobre una pila vacía se ejecuta \`${opsText(p.ops)}\`. ¿Qué valor devuelve después \`peek()\`?`,
    explanation: (_p: StackSeqParams, answer: string) =>
      `Cada \`pop()\` quita el último que entró (LIFO); el tope final es el último apilado que no se ha desapilado: ${answer}.`,
  },
  's-03': {
    prompt: 'En una pila sobre arreglo que duplica su capacidad al llenarse, ¿cuál es el coste amortizado de `push`?',
    options: ['`O(1)`', '`O(n)`', '`O(log n)`', '`O(n²)`'],
    explanation:
      'La inserción que duplica copia `n` elementos, pero desde la duplicación anterior han entrado al menos `n/2` elementos, y entre ellos se reparte: el coste amortizado de `push` sigue siendo `O(1)`.',
  },
  's-04': {
    prompt: 'En una pila dinámica sobre arreglo, el `push` que encuentra el arreglo lleno cuesta `O(n)`.',
    explanation:
      'Verdadero. Hay que reservar un arreglo del doble y copiar los `n` elementos antes de escribir el nuevo. Es el amortizado, no ese `push` concreto, el que vale `O(1)`.',
  },
  'sp-capacity': {
    prompt: (p: StackGrowParams) =>
      `Una pila sobre arreglo empieza vacía con capacidad 4 y duplica la capacidad cuando está llena. ¿Qué capacidad tiene tras ${p.n} \`push\`?`,
    explanation: (p: StackGrowParams, answer: string) =>
      `Solo crece cuando un \`push\` encuentra el arreglo lleno: 4 → 8 → 16. La menor capacidad de la secuencia que da cabida a ${p.n} elementos es ${answer}.`,
  },
  'sp-copies': {
    prompt: (p: StackGrowParams) =>
      `Una pila sobre arreglo empieza vacía con capacidad 4 y duplica la capacidad cuando está llena, copiando los elementos al arreglo nuevo. ¿Cuántos elementos se copian en total durante ${p.n} \`push\`?`,
    explanation: (p: StackGrowParams, answer: string) =>
      `Cada crecimiento copia los elementos que llenaban el arreglo anterior: 4 al pasar a 8 y, si hace falta, 8 más al pasar a 16. Para ${p.n} \`push\` suman ${answer}.`,
  },
  's-05': {
    prompt: 'En una cola sobre lista simple con `head` y `tail`, ¿por qué se encola por `tail` y se desencola por `head`?',
    options: [
      'Porque borrar `tail` en una lista simple obliga a recorrerla para encontrar el penúltimo',
      'Porque insertar por `head` en una lista simple cuesta `O(n)`',
      'Porque así la cola se comporta como una pila',
      'Porque `tail` no puede apuntar a un nodo que se vaya a borrar',
    ],
    explanation:
      'Insertar tras `tail` y borrar `head` son `O(1)`. Al revés, sacar por `tail` necesitaría el penúltimo nodo, y en una lista simple solo se llega a él recorriéndola.',
  },
  's-06': {
    prompt: 'En una cola sobre lista simple, desencolar por `tail` cuesta `O(1)` igual que por `head`.',
    explanation:
      'Falso. Para borrar `tail` hay que actualizar el `next` del penúltimo, y en una lista simple solo se encuentra recorriéndola: `O(n)`. Por eso el frente es `head`.',
  },
  'sp-front': {
    prompt: (p: StackSeqParams) =>
      `Sobre una cola vacía se ejecuta \`${opsText(p.ops)}\`. ¿Qué valor devuelve después \`peek()\`?`,
    explanation: (p: StackSeqParams, answer: string) =>
      `Una cola es FIFO: los ${dequeues(p.ops)} \`dequeue()\` quitan los primeros en llegar, así que el frente es el siguiente en orden de llegada: ${answer}.`,
  },
  's-07': {
    prompt: 'En una cola circular, ¿por qué se guarda `size` además de `front`?',
    options: [
      'Porque con solo `front` y `rear` la cola llena y la vacía tienen `front = rear`',
      'Porque sin `size` no se puede calcular `front mod m`',
      'Porque desencolar necesita desplazar `size` elementos',
      'Porque `size` indica la capacidad máxima del arreglo',
    ],
    explanation:
      'Llena y vacía dejan `front = rear`, así que con esos dos índices no se distinguen. Guardar `size` (o dejar siempre una casilla libre) resuelve la ambigüedad.',
  },
  's-08': {
    prompt: 'En la cola circular, `rear` no se almacena: se calcula como `(front + size) mod m`.',
    explanation:
      'Verdadero. Con `front` y `size` la siguiente casilla libre queda determinada; el `mod m` hace que dé la vuelta al llegar al final del arreglo.',
  },
  'sp-rear': {
    prompt: (p: RingParams) =>
      `Una cola circular de capacidad \`m = ${p.m}\` (casillas 0…${p.m - 1}) tiene \`front = ${p.front}\` y \`size = ${p.size}\`. ¿En qué casilla se escribe el siguiente \`enqueue\`?`,
    explanation: (p: RingParams, answer: string) =>
      `\`rear = (front + size) mod m = (${p.front} + ${p.size}) mod ${p.m} = ${answer}\`: la casilla siguiente al último elemento, dando la vuelta si hace falta.`,
  },
  'sp-ring': {
    prompt: (p: RingOpsParams) =>
      `Una cola circular de capacidad \`m = ${p.m}\` tiene \`front = ${p.front}\` y \`size = ${p.size}\`. Se ejecuta \`${opsText(p.ops)}\`. ¿En qué casilla queda el último valor encolado?`,
    explanation: (p: RingOpsParams, answer: string) =>
      `Cada \`enqueue\` escribe en \`(front + size) mod ${p.m}\`. Un \`dequeue\` avanza \`front\` una casilla y resta 1 a \`size\`, así que no mueve \`rear\`: solo cuentan los \`enqueue\` y el último cae en la casilla ${answer}.`,
  },
  's-09': {
    prompt: 'En una deque sobre lista enlazada, ¿qué operación exige que la lista sea doble para costar `O(1)`?',
    options: ['`popBack`', '`pushFront`', '`popFront`', '`pushBack`'],
    explanation:
      'Para sacar el último hay que llegar al penúltimo: con `prev` es `tail.prev`, sin recorrer. En una lista simple solo se alcanza recorriéndola, `O(n)`. Las otras tres ya son `O(1)` con `head` y `tail`.',
  },
  's-10': {
    prompt: 'Una deque usada solo con `pushFront` y `popFront` se comporta como una pila.',
    explanation:
      'Verdadero. Si se entra y se sale por el mismo extremo, el último en entrar es el primero en salir (LIFO). Entrando por un extremo y saliendo por el otro sería una cola.',
  },
  'sp-deque': {
    prompt: (p: StackSeqParams) =>
      `Sobre una deque vacía se ejecuta \`${opsText(p.ops)}\`. ¿Qué contiene al final, del frente al final?`,
    explanation: (_p: StackSeqParams, answer: string) =>
      `\`pushFront\` y \`popFront\` actúan sobre el frente; \`pushBack\` y \`popBack\`, sobre el final. Aplicando cada operación por su extremo queda ${answer}.`,
  },
  's-11': {
    prompt: 'Al evaluar una expresión postfija con una pila, ¿qué se hace al leer un operador binario?',
    options: [
      'Desapilar dos operandos, aplicar el operador y apilar el resultado',
      'Apilar el operador hasta leer el siguiente número',
      'Desapilar un operando y combinarlo con el siguiente número leído',
      'Vaciar la pila y operar todos sus elementos',
    ],
    explanation:
      'En postfija los operandos ya están en la pila cuando llega el operador: se desapilan los dos últimos, se aplica y el resultado vuelve a la pila. No hacen falta paréntesis ni precedencias.',
  },
  's-12': {
    prompt: 'Si BFS usa una pila en lugar de una cola, sigue visitando el grafo por niveles.',
    explanation:
      'Falso. La cola hace que los vértices descubiertos esperen en orden de llegada, nivel a nivel. Con una pila se atiende primero el último descubierto y se pierde el orden por niveles.',
  },
  's-13': {
    prompt: 'Al comprobar `( [ ) ]` con una pila, ¿por qué es incorrecta?',
    options: [
      'Al leer `)` el tope es `[`, que no le empareja',
      'Porque al final la pila no queda vacía',
      'Porque hay más cierres que aperturas',
      'Porque `[` no puede ir dentro de `(`',
    ],
    explanation:
      'Se apilan `(` y `[`. El cierre `)` debe coincidir con el tope, que es `[`: no empareja y la comprobación falla aunque haya tantas aperturas como cierres.',
  },
  'sp-postfix': {
    prompt: (p: PostfixParams) => `¿Cuánto vale la expresión postfija \`${p.tokens.join(' ')}\`?`,
    explanation: (_p: PostfixParams, answer: string) =>
      `Los números se apilan; cada operador desapila \`b\` (el tope) y después \`a\`, y apila \`a op b\`. El orden importa en la resta. Al final queda en la pila ${answer}.`,
  },
  'sp-depth': {
    prompt: (p: BracketParams) =>
      `Se comprueba \`${p.text}\` con una pila: cada apertura se apila y cada cierre desapila. ¿Cuántos elementos llega a tener la pila como máximo?`,
    explanation: (_p: BracketParams, answer: string) =>
      `La altura de la pila es el número de aperturas aún sin cerrar; su máximo es el anidamiento más profundo de la expresión: ${answer}. No coincide con el total de aperturas, porque los cierres desapilan.`,
  },
};
