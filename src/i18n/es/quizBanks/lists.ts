import type {
  ListCircularParams,
  ListInsertParams,
  ListPrevParams,
  ListSearchParams,
  ListValuesParams,
} from '../../../lib/quiz/banks/lists';

/* Textos de la evaluación de Listas enlazadas (tema 02); claves = ids de `lib/quiz/banks/lists.ts`. */

const simple = (values: number[]) => `head → ${values.join(' → ')} → NULL`;
const doble = (values: number[]) => `NULL ← ${values.join(' ⇄ ')} → NULL`;

export const listsQuestions = {
  'l-01': {
    prompt: '¿Por qué leer el valor de la posición i de una lista simple cuesta `O(n)`?',
    options: [
      'No hay acceso directo: hay que seguir i enlaces `next` desde `head`',
      'Los nodos se guardan ordenados y hay que buscar el valor',
      'Hay que copiar la lista a un arreglo antes de indexar',
      'Cada nodo guarda su índice y hay que compararlo con i',
    ],
    explanation:
      'La lista solo conoce `head`; la dirección de cada nodo está en el `next` del anterior. Llegar al nodo i obliga a dar i saltos, y en el peor caso i es del orden de n.',
  },
  'l-02': {
    prompt: 'Los nodos de una lista enlazada ocupan posiciones de memoria consecutivas.',
    explanation:
      'Falso. Cada nodo se reserva por separado y puede estar en cualquier dirección: el orden lo dan los punteros `next`, no las posiciones en memoria.',
  },
  'lp-hops': {
    prompt: (p: ListSearchParams) =>
      `En la lista \`${simple(p.values)}\`, ¿cuántos saltos \`curr = curr.next\` da \`curr\` desde \`head\` hasta llegar al nodo de valor ${p.target}?`,
    explanation: (p: ListSearchParams, answer: string) =>
      `El ${p.target} está en la posición ${answer} contando desde 0; \`curr\` empieza en \`head\` (posición 0) y cada salto avanza una posición: ${answer} saltos.`,
  },
  'l-03': {
    prompt: 'Para insertar `nuevo` detrás de `curr` en una lista simple, ¿en qué orden se reasignan los punteros?',
    options: [
      'Primero `nuevo.next = curr.next`, después `curr.next = nuevo`',
      'Primero `curr.next = nuevo`, después `nuevo.next = curr.next`',
      'Solo `curr.next = nuevo`; `nuevo.next` queda en `NULL`',
      'Primero `head = nuevo`, después `nuevo.next = curr`',
    ],
    explanation:
      'Si se pisa `curr.next` primero, se pierde la dirección del sucesor y `nuevo.next` acabaría apuntando a sí mismo: el resto de la lista quedaría inaccesible. Hay que copiar el enlace antes de reemplazarlo.',
  },
  'l-04': {
    prompt: 'Sin puntero `tail`, insertar al final de una lista simple cuesta `O(n)`.',
    explanation:
      'Verdadero. Sin `tail` no se sabe dónde está el último nodo: hay que recorrer la lista entera desde `head` para encontrarlo. Con `tail`, son dos reasignaciones en `O(1)`.',
  },
  'lp-insert': {
    prompt: (p: ListInsertParams) =>
      `Se inserta el valor ${p.value} en la posición ${p.index} (contando desde 0) de la lista \`${simple(p.values)}\`. ¿Cómo queda la lista de \`head\` a \`tail\`?`,
    explanation: (p: ListInsertParams, answer: string) =>
      `\`curr\` avanza hasta la posición ${p.index - 1} (el ${p.values[p.index - 1]}); el nuevo nodo apunta al ${p.values[p.index]} y \`curr.next\` pasa a apuntar al nuevo, que ocupa la posición ${p.index}: \`${answer}\`.`,
  },
  'l-05': {
    prompt: '¿Por qué borrar el último nodo de una lista simple cuesta `O(n)` aunque exista `tail`?',
    options: [
      'Hay que encontrar el penúltimo para enlazarlo a `NULL` y hacer `tail = prev`',
      'Hay que desplazar los demás nodos una posición',
      'Hay que recorrer la lista para liberar la memoria del nodo',
      'Hay que comprobar que el valor no está repetido',
    ],
    explanation:
      'El último nodo no conoce a su predecesor. Para que el penúltimo pase a ser `tail` hay que llegar a él desde `head`, recorriendo la lista.',
  },
  'l-06': {
    prompt: 'Al eliminar por valor en una lista simple, el recorrido lleva dos punteros: `prev` y `curr`.',
    explanation:
      'Verdadero. Al encontrar el nodo en `curr` hay que hacer `prev.next = curr.next`, y en una lista simple el nodo no sabe quién es su anterior: `prev` lo arrastra el propio recorrido.',
  },
  'lp-search': {
    prompt: (p: ListSearchParams) =>
      `En la lista \`${simple(p.values)}\`, ¿cuántos nodos compara una búsqueda lineal del valor ${p.target}?`,
    explanation: (p: ListSearchParams, answer: string) =>
      p.values.includes(p.target)
        ? `Se compara cada nodo desde \`head\` hasta encontrar el ${p.target}, que está en la posición ${p.values.indexOf(p.target)}: ${answer} comparaciones, contando la que acierta.`
        : `El ${p.target} no está: se comparan los ${answer} nodos y el recorrido termina en \`NULL\`.`,
  },
  'lp-remove': {
    prompt: (p: ListSearchParams) =>
      `Se elimina por valor el ${p.target} de la lista \`${simple(p.values)}\`. ¿Cómo queda la lista de \`head\` a \`tail\`?`,
    explanation: (p: ListSearchParams, answer: string) => {
      const k = p.values.indexOf(p.target);
      const how =
        k === 0
          ? `es \`head\`, así que \`head\` pasa al ${p.values[1]}`
          : k === p.values.length - 1
            ? `es \`tail\`: \`prev\` (el ${p.values[k - 1]}) apunta a \`NULL\` y pasa a ser \`tail\``
            : `\`prev\` (el ${p.values[k - 1]}) salta por encima de él y apunta al ${p.values[k + 1]}`;
      return `El ${p.target} ${how}. El resto del orden no cambia: \`${answer}\`.`;
    },
  },
  'l-07': {
    prompt: 'Al invertir una lista simple, ¿por qué se guarda `next = curr.next` antes de hacer `curr.next = prev`?',
    options: [
      'Al reasignar `curr.next` se perdería el acceso al resto de la lista',
      'Para poder deshacer la inversión si falla',
      'Porque `prev` todavía no está inicializado',
      'Para contar los nodos que quedan por invertir',
    ],
    explanation:
      '`curr.next` es el único camino hacia los nodos que faltan. Si se reemplaza por `prev` sin copiarlo antes, `curr` no podría avanzar y el resto de la lista quedaría inaccesible.',
  },
  'l-08': {
    prompt: 'Invertir una lista in situ necesita `O(n)` memoria extra.',
    explanation:
      'Falso. Solo se usan tres punteros auxiliares (`prev`, `curr` y `next`): `O(1)` memoria extra. El tiempo sí es `O(n)`, porque se visita cada nodo una vez.',
  },
  'lp-reverse': {
    prompt: (p: ListValuesParams) =>
      `Se invierte in situ la lista simple \`${simple(p.values)}\`. ¿Cuántas reasignaciones de punteros se hacen en total, contando las de \`head\` y \`tail\`?`,
    explanation: (p: ListValuesParams, answer: string) =>
      `Cada uno de los ${p.values.length} nodos cambia su \`next\` una vez, y al final se intercambian \`head\` y \`tail\`: ${p.values.length} + 2 = ${answer}.`,
  },
  'l-09': {
    prompt: '¿Qué permite el enlace `prev` al borrar el último nodo de una lista doble?',
    options: [
      'Llegar al penúltimo por `tail.prev` sin recorrer: `O(1)`',
      'Que la búsqueda del último pase a ser `O(log n)`',
      'Que no haya que actualizar `tail`',
      'Liberar el nodo sin reasignar ningún puntero',
    ],
    explanation:
      'El penúltimo es `tail.prev`: basta con poner su `next` a `NULL` y moverle `tail`. En una lista simple habría que recorrerla para encontrarlo.',
  },
  'l-10': {
    prompt: 'En una lista doble, eliminar el nodo de la posición i cuesta `O(1)`.',
    explanation:
      'Falso. El desenlace son dos reasignaciones, pero antes hay que llegar al nodo i recorriendo desde un extremo: `O(n)`. Solo es `O(1)` si ya se tiene una referencia al nodo.',
  },
  'lp-prev': {
    prompt: (p: ListPrevParams) =>
      `En la lista doble \`${doble(p.values)}\` se elimina el nodo de la posición ${p.index} (contando desde 0). Después, ¿a qué valor apunta \`prev\` del nodo ${p.probe}?`,
    explanation: (p: ListPrevParams, answer: string) =>
      `Al desenlazar el ${p.values[p.index]}, su anterior y su siguiente se apuntan entre sí: \`curr.next.prev = curr.prev\`, así que el \`prev\` del ${p.probe} pasa a ser el ${answer}.`,
  },
  'l-11': {
    prompt: '¿Cuándo termina el recorrido completo de una lista circular que empieza en `head`?',
    options: [
      'Cuando `curr` vuelve a ser `head`',
      'Cuando `curr` llega a `NULL`',
      'Cuando `curr.next` es `NULL`',
      'Después de dar 2n saltos',
    ],
    explanation:
      'En una circular ningún `next` es `NULL`: `tail.next = head`. El recorrido se detiene al volver al punto de partida.',
  },
  'l-12': {
    prompt: 'En una lista circular simple de un solo nodo, el `next` de ese nodo apunta a sí mismo.',
    explanation:
      'Verdadero. El nodo es a la vez `head` y `tail`, y el cierre exige `tail.next = head`: el nodo se apunta a sí mismo.',
  },
  'lp-circular': {
    prompt: (p: ListCircularParams) =>
      `En la lista circular simple \`head → ${p.values.join(' → ')}\` (con \`tail.next = head\`), \`curr\` parte del nodo ${p.start} y da ${p.hops} saltos \`curr = curr.next\`. ¿En qué valor termina?`,
    explanation: (p: ListCircularParams, answer: string) =>
      `El ${p.start} está en la posición ${p.values.indexOf(p.start)} y, al llegar a \`tail\`, el siguiente salto vuelve a \`head\`: la posición final es \`(${p.values.indexOf(p.start)} + ${p.hops}) mod ${p.values.length} = ${(p.values.indexOf(p.start) + p.hops) % p.values.length}\`, el ${answer}.`,
  },
  'l-13': {
    prompt: '¿Qué operación es `O(1)` en un arreglo dinámico pero `O(n)` en una lista enlazada?',
    options: ['Acceso por índice', 'Insertar al inicio', 'Buscar un valor', 'Insertar en una posición intermedia'],
    explanation:
      'El arreglo calcula la dirección del elemento i directamente; la lista tiene que seguir i enlaces. Insertar al inicio es al revés, y buscar o insertar en medio son `O(n)` en las dos.',
  },
  'l-14': {
    prompt: 'Con el mismo `O(n)`, ¿por qué recorrer un arreglo suele ser más rápido que recorrer una lista?',
    options: [
      'Su memoria es contigua y la caché trae los elementos vecinos',
      'El arreglo hace menos comparaciones por elemento',
      'La lista tiene que reservar memoria en cada salto',
      'El arreglo se recorre de dos en dos elementos',
    ],
    explanation:
      'Al leer un elemento del arreglo, la caché carga también los siguientes. Los nodos de una lista pueden estar dispersos y cada salto `curr = curr.next` puede fallar en caché.',
  },
  'l-15': {
    prompt: 'Insertar al inicio cuesta `O(1)` tanto en un arreglo dinámico como en una lista simple.',
    explanation:
      'Falso. En la lista basta `nuevo.next = head; head = nuevo`, pero en el arreglo hay que desplazar los n elementos una posición: `O(n)`.',
  },
  'l-16': {
    prompt: 'Una lista doble necesita dos punteros extra por elemento, frente a uno de la lista simple.',
    explanation:
      'Verdadero. Cada nodo guarda `next` y `prev`. Es el precio de recorrer en los dos sentidos y de borrar en `O(1)` con una referencia al nodo.',
  },
};
