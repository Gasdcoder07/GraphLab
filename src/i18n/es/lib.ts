/*
 * Textos de la lógica pura (`lib/`): trazas paso a paso de árboles y listas,
 * invariantes, validación de entradas y avisos. Ver `lib/msg.ts`.
 * Toda entrada es una función (aunque no reciba argumentos).
 */
type Key = number | string;

/** Formato de claves: palabras entre comillas latinas, números tal cual. */
const k = (key: Key) => (typeof key === 'string' ? `«${key}»` : String(key));

export const lib = {
  raw: (text: string) => text,
  keyLabel: (key: Key) => k(key),

  /* ---- Valores genéricos de invariantes ---------------------------------- */
  yes: () => 'sí',
  no: () => 'no',
  heldF: () => 'cumplida',
  violatedF: () => 'violada',
  heldM: () => 'cumplido',
  violatedM: () => 'violado',

  /* ---- Árboles: comunes --------------------------------------------------- */
  opDone: () => 'Operación terminada',
  searchDone: () => 'Búsqueda terminada',
  invalidOp: () => 'Operación no válida.',
  keyExists: (key: Key) => `La clave ${k(key)} ya existe; el árbol no cambia`,
  notInTree: (key: Key) => `${k(key)} no está en el árbol`,
  nothingToRemove: (key: Key) => `${k(key)} no está en el árbol; nada que eliminar`,
  insertRoot: (key: Key) => `Insertar ${k(key)} como raíz`,
  removeKey: (key: Key) => `Eliminar ${k(key)}`,
  successorOf: (key: Key, succ: Key) => `Sucesor de ${k(key)}: ${k(succ)}`,
  errNotNumeric: (key: Key) => `Clave no numérica: ${k(key)}`,
  keyWord: () => 'Usa de 1 a 12 letras minúsculas sin acentos.',
  keyInteger: (range: number) => `Introduce un entero entre −${range} y ${range}.`,
  keyRange: (range: number) => `La clave debe estar entre −${range} y ${range}.`,

  /* ---- BST ---------------------------------------------------------------- */
  bstFound: (key: Key, nodeKey: Key) => `${k(key)} = ${k(nodeKey)}: clave encontrada`,
  bstCompare: (key: Key, left: boolean, nodeKey: Key) =>
    `${k(key)} ${left ? '<' : '>'} ${k(nodeKey)}: ir a la ${left ? 'izquierda' : 'derecha'}`,
  bstRemoveSuccessor: (key: Key) => `Eliminar el sucesor ${k(key)} de su posición original`,
  bstRemove: (key: Key, leaf: boolean) => `Eliminar ${k(key)}${leaf ? ' (hoja)' : ' y subir su hijo'}`,
  bstPlace: (key: Key, left: boolean, parent: Key) =>
    `Colocar ${k(key)} como hijo ${left ? 'izquierdo' : 'derecho'} de ${k(parent)}`,
  bstOrder: () => 'Orden BST',
  bstSorted: () => 'ordenado',
  bstUnsorted: () => 'desordenado',
  bstLinks: () => 'Enlaces padre',
  bstLinksOk: () => 'consistentes',
  bstLinksBroken: () => 'rotos',

  /* ---- AVL ---------------------------------------------------------------- */
  avlRotLeftLR: (key: Key) => `Rotación izquierda (caso LR) en ${k(key)}`,
  avlRotRight: (key: Key) => `Rotación derecha en ${k(key)}`,
  avlRotRightRL: (key: Key) => `Rotación derecha (caso RL) en ${k(key)}`,
  avlRotLeft: (key: Key) => `Rotación izquierda en ${k(key)}`,
  avlBalanceOk: () => 'todos los nodos',
  avlBalanceBad: () => 'desequilibrio',
  avlHeights: () => 'Alturas',
  avlHeightsOk: () => 'correctas',
  avlHeightsBad: () => 'incorrectas',

  /* ---- Heap --------------------------------------------------------------- */
  heapOrderOk: (a: Key, b: Key) => `${k(a)} no es más prioritaria que ${k(b)}: el orden ya cumple`,
  heapCompareSwap: (a: Key, min: boolean, b: Key) => `${k(a)} ${min ? '<' : '>'} ${k(b)}: intercambiar con el padre`,
  heapSwapUp: (value: Key, index: number) => `Intercambio: ${k(value)} sube a [${index}]`,
  heapChildrenOk: (value: Key) => `${k(value)} cumple la propiedad respecto de sus hijos`,
  heapCompareChild: (index: number, best: number) => `Comparar [${index}] con su hijo más prioritario [${best}]`,
  heapSwapDown: (value: Key, index: number) => `Intercambio: ${k(value)} baja a [${index}]`,
  heapPlaceEnd: (key: Key, index: number) => `Colocar ${k(key)} al final, posición [${index}]`,
  heapEmpty: () => 'El heap está vacío; no hay raíz que extraer',
  heapExtractRoot: (root: Key) => `Raíz [0] = ${k(root)}: se extrae`,
  heapMoveLast: (last: Key) => `Mover el último elemento ${k(last)} a la raíz`,
  heapNowEmpty: () => 'El heap queda vacío',
  heapExtracted: (root: Key) => `Operación terminada: se extrajo ${k(root)}`,
  heapFoundAt: (key: Key, index: number) => `${k(key)} encontrada en [${index}]`,
  heapMismatch: (index: number, value: Key) => `[${index}] = ${k(value)}: no coincide`,
  heapNotIn: (key: Key) => `${k(key)} no está en el heap`,
  heapPropMin: () => 'Propiedad de min-heap',
  heapPropMax: () => 'Propiedad de max-heap',
  heapShape: () => 'Forma completa',
  heapDense: () => 'arreglo denso',
  listCurrTail: (tail: string, prev: string) => `curr = tail (${tail}), prev = curr.prev (${prev}) · sin recorrer`,
  /* ---- Pilas y colas (PILA/LAB) ------------------------------------------- */
  stackFull: (max: number) => `La estructura ya tiene ${max} elementos: saca alguno antes de añadir`,
  stackOverflow: (capacity: number) => `Desbordamiento: el arreglo ya ocupa ${capacity} casillas, el máximo del laboratorio`,
  stackUnderflow: () => 'Subdesbordamiento: la pila está vacía, no hay tope que sacar',
  queueUnderflow: () => 'La cola está vacía: no hay frente que sacar',
  dequeEmpty: () => 'La deque está vacía: añade un valor por cualquiera de los extremos',
  stackGrow: (size: number, capacity: number) => `Arreglo lleno (${size}/${size}): reservar uno nuevo de ${capacity} casillas`,
  stackCopied: (n: number, capacity: number) => `Copiar ${n} elementos al arreglo de ${capacity}: coste O(n) solo en esta inserción`,
  stackArrayPush: (value: number, top: number) => `A[${top}] = ${value}; top = ${top}`,
  stackPushed: (value: number, size: number) => `${value} apilado · ${size} elementos`,
  stackArrayTop: (top: number, value: number) => `top = ${top}: A[${top}] = ${value}`,
  stackArrayPop: (value: number, size: number) => `Sacar ${value}; top = ${size - 1}`,
  stackPopped: (value: number, size: number) => `${value} desapilado · ${size} elementos`,
  stackPeeked: (value: number) => `Tope: ${value} (sin modificar la pila)`,
  stackTopIs: (value: number) => `top = head: ${value}`,
  queueFrontIs: (value: number) => `front = head: ${value}`,
  ringFull: (m: number) => `Cola llena: size = m = ${m}; saca algún elemento antes de encolar`,
  ringRear: (front: number, size: number, m: number, rear: number) => `rear = (front + size) mod m = (${front} + ${size}) mod ${m} = ${rear}`,
  ringPlace: (value: number, rear: number) => `A[${rear}] = ${value}; size + 1`,
  queueEnqueued: (value: number, size: number) => `${value} encolado · ${size} elementos`,
  ringFront: (front: number, value: number) => `front = ${front}: A[${front}] = ${value}`,
  ringAdvance: (old: number, m: number, front: number) => `front = (${old} + 1) mod ${m} = ${front}; size − 1`,
  queueDequeued: (value: number, size: number) => `${value} desencolado · ${size} elementos`,
  queuePeeked: (value: number) => `Frente: ${value} (sin modificar la cola)`,
  stackCapacity: () => 'Capacidad',
  stackCapacityValue: (size: number, capacity: number) => `${size}/${capacity}`,
  stackContiguous: () => 'Contigüidad',
  ringIndexes: () => 'front y rear',
  ringIndexesValue: (front: number, rear: number) => `${front} · ${rear}`,
  stackNoTraversal: () => 'Extremos O(1)',
  heapInserted: (key: Key, swaps: number) => `Operación terminada: ${k(key)} insertada tras ${swaps} intercambios`,
  heapFull: (max: number) => `El heap ya tiene ${max} claves: extrae alguna antes de insertar`,
  heapSortedBlocked: () => 'El arreglo está ordenado por heapsort: construye el heap para volver a operar',
  heapBuildEmpty: () => 'No hay valores: escribe una lista o carga una semilla antes de construir',
  heapListTooLong: (max: number) => `Escribe como máximo ${max} valores separados por espacios o comas.`,
  heapBuildStart: (n: number, firstLeaf: number) =>
    `Arreglo de partida con ${n} claves: las hojas [${firstLeaf}…${n - 1}] ya son heaps`,
  heapifyAt: (index: number, value: Key) => `Hundir [${index}] = ${k(value)} dentro de su subárbol`,
  heapBuilt: (comparisons: number, swaps: number) =>
    `Heap construido en O(n): ${comparisons} comparaciones y ${swaps} intercambios`,
  heapSortStart: (n: number) => `Heapsort sobre ${n} claves: la raíz es siempre la siguiente en salir`,
  heapSortSwap: (root: Key, end: number) => `Intercambiar la raíz ${k(root)} con el último del heap, [${end}]`,
  heapSortFixed: (value: Key, index: number) => `${k(value)} queda fija en [${index}]: zona ordenada`,
  heapSorted: (ascending: boolean) =>
    `Arreglo ordenado de forma ${ascending ? 'ascendente' : 'descendente'} en O(n log n), sin memoria extra`,
  heapSortShort: () => 'Con menos de dos claves no hay nada que ordenar: inserta más valores',
  heapSortedZone: () => 'Zona ordenada',
  heapSortedCount: (n: number) => `${n} fijas`,

  /* ---- Rojo-negro --------------------------------------------------------- */
  rbUncleRed: (p: Key, u: Key, g: Key) => `Tío rojo: recolorear ${k(p)}, ${k(u)} a negro y ${k(g)} a rojo`,
  rbRotLeftZigzag: (key: Key) => `Rotación izquierda en ${k(key)} (zigzag)`,
  rbRotRightZigzag: (key: Key) => `Rotación derecha en ${k(key)} (zigzag)`,
  rbRecolorRotate: (key: Key) => `Recoloreo y rotación en ${k(key)}`,
  rbRootBlack: () => 'La raíz vuelve a negro',
  rbSiblingRed: (p: Key) => `Hermano rojo: rotar ${k(p)} para obtener un hermano negro`,
  rbSiblingToRed: (w: Key, p: Key) => `Hermano ${k(w)} a rojo: el déficit sube a ${k(p)}`,
  rbRotateSibling: (w: Key) => `Rotación en el hermano ${k(w)}`,
  rbRotateRestore: (p: Key) => `Rotación en ${k(p)}: se restablece la altura negra`,
  rbNewRed: () => 'Nodo nuevo en rojo',
  rbColor1: () => 'Color 1: nodo rojo o negro',
  rbColor2: () => 'Color 2: la raíz es negra',
  rbColor3: () => 'Color 3: hojas NIL negras',
  rbColor4: () => 'Color 4: sin rojo-rojo',
  rbColor5: () => 'Color 5: altura negra uniforme',
  rbEveryNode: () => 'todo nodo',
  rbImplicit: () => 'implícito',

  /* ---- B-tree ------------------------------------------------------------- */
  btSplit: (mid: Key, newRoot: boolean) =>
    `Dividir nodo lleno: ${k(mid)} sube a ${newRoot ? 'la nueva raíz' : 'el padre'}`,
  btFoundIn: (key: Key, keys: string) => `${k(key)} encontrada en el nodo ${keys}`,
  btDescendSearch: (key: Key, keys: string, child: number) => `${k(key)} no está en ${keys}: bajar al hijo ${child}`,
  btInsertLeaf: (key: Key, at: number) => `Insertar ${k(key)} en la hoja, posición ${at}`,
  btDescendInsert: (child: number, key: Key) => `Bajar al hijo ${child} para insertar ${k(key)}`,
  btMerge: (i: number, sep: Key) => `Fusionar hijos ${i} y ${i + 1} con la clave ${k(sep)}`,
  btBorrowLeft: (key: Key) => `Préstamo desde la izquierda: ${k(key)} sube al padre`,
  btBorrowRight: (key: Key) => `Préstamo desde la derecha: ${k(key)} sube al padre`,
  btRemoveLeaf: (key: Key) => `Eliminar ${k(key)} de la hoja`,
  btReplacePred: (key: Key, pred: Key) => `${k(key)} es interna: reemplazar por su predecesor ${k(pred)}`,
  btReplaceSucc: (key: Key, succ: Key) => `${k(key)} es interna: reemplazar por su sucesor ${k(succ)}`,
  btOccupancy: (t: number) => `Ocupación t−1 … 2t−1 (t = ${t})`,
  btLeaves: () => 'Hojas al mismo nivel',
  btSorted: () => 'Claves ordenadas',

  /* ---- Trie --------------------------------------------------------------- */
  trieErrWord: () => 'Palabra inválida: usa de 1 a 12 letras minúsculas sin acentos.',
  trieErrNumber: () => 'El trie opera con palabras, no con números.',
  trieAdvanceEdge: (ch: string) => `Avanzar por la arista ${k(ch)}`,
  trieCreateEdge: (ch: string) => `Crear arista ${k(ch)} desde el nodo actual`,
  trieExists: (word: string) => `${k(word)} ya existe; el trie no cambia`,
  trieMarkTerminal: (word: string) => `Marcar el nodo final como terminal: ${k(word)}`,
  trieAdvance: (ch: string) => `Avanzar por ${k(ch)}`,
  trieFound: (word: string) => `${k(word)} está en el trie`,
  trieNotFound: (word: string) => `${k(word)} no está en el trie`,
  trieNothingToRemove: (word: string) => `${k(word)} no está en el trie; nada que eliminar`,
  trieUnmark: (word: string) => `Desmarcar terminal en ${k(word)}`,
  triePrune: (ch: string) => `Podar la rama ${k(ch)}`,
  trieLeaves: () => 'Hojas terminales',
  trieWords: () => 'Palabras almacenadas',

  /* ---- Listas: validación y límites -------------------------------------- */
  listValue: (range: number) => `Introduce un valor entero entre −${range} y ${range}.`,
  listValueRange: (range: number) => `El valor debe estar entre −${range} y ${range}.`,
  listIndex: () => 'Introduce una posición entera mayor o igual que 0.',
  listFull: (max: number) => `La lista admite como máximo ${max} nodos: elimina alguno antes de insertar.`,
  listEmptyRemove: () => 'La lista está vacía: inserta un valor antes de eliminar.',
  listInsertRange: (max: number) => `La posición debe estar entre 0 y ${max} para insertar.`,
  listRemoveRange: (max: number) => `La posición debe estar entre 0 y ${max} para eliminar.`,

  /* ---- Listas: trazas ----------------------------------------------------- */
  listSelfLoopDoubly: () => 'nuevo.next = nuevo.prev = nuevo: un solo nodo cierra el ciclo',
  listSelfLoop: () => 'nuevo.next = nuevo: un solo nodo cierra el ciclo',
  listFirstNode: () => 'head = tail = nuevo: la lista tenía 0 nodos',
  listCreate: (value: number) => `Se crea el nodo nuevo con valor ${value}`,
  listCreateAfter: (value: number, after: string) => `Se crea el nodo nuevo con valor ${value} tras ${after}`,
  listNewNextHead: (head: string) => `nuevo.next = head (${head})`,
  listHeadPrevNew: (head: string, value: number) => `head.prev = nuevo: ${head} apunta hacia atrás a ${value}`,
  listNewPrevTail: (tail: string) => `nuevo.prev = tail (${tail})`,
  listHeadIsNew: (value: number) => `head = nuevo: ${value} es el primer nodo`,
  listTailNextNewHead: () => 'tail.next = nuevo: el ciclo se cierra en el nuevo head',
  listInsertedHead: (value: number, n: number) => `${value} insertado al inicio en O(1) · n = ${n}`,
  listNewNextHeadClose: (head: string) => `nuevo.next = head (${head}): el nodo nuevo cierra el ciclo`,
  listHeadPrev: () => 'head.prev = nuevo',
  listTailNextNew: (tail: string, value: number) => `tail.next = nuevo: ${tail} enlaza con ${value}`,
  listTailIsNew: () => 'tail = nuevo: sin recorrer la lista gracias al puntero tail',
  listInsertedTail: (value: number, n: number) => `${value} insertado al final en O(1) · n = ${n}`,
  listCurrHead: (value: string) => `curr = head (posición 0, valor ${value})`,
  listCurrNext: (index: number, value: string) => `curr = curr.next → posición ${index} (valor ${value})`,
  listNewNextCurrNext: (after: string) => `nuevo.next = curr.next (${after})`,
  listNewPrevCurr: (curr: string) => `nuevo.prev = curr (${curr})`,
  listCurrNextPrevNew: (after: string, value: number) => `curr.next.prev = nuevo: ${after} apunta hacia atrás a ${value}`,
  listCurrNextNew: (value: number, index: number) => `curr.next = nuevo: ${value} queda en la posición ${index}`,
  listInsertedAt: (value: number, index: number, hops: number, n: number) =>
    `${value} insertado en la posición ${index} tras ${hops} saltos · n = ${n}`,
  listSearchEmpty: () => 'La lista está vacía: no hay nada que buscar',
  listFoundAfter: (value: number, index: number, comparisons: number) =>
    `${value} encontrado en la posición ${index} tras ${comparisons} comparaciones`,
  listCompare: (value: number, index: number, current: number) =>
    `¿curr.valor = ${value}? Posición ${index}: ${current} ≠ ${value}`,
  listNotFound: (circular: boolean, value: number, comparisons: number) =>
    `${circular ? 'curr vuelve a head' : 'curr llega a NULL'}: ${value} no está en la lista (${comparisons} comparaciones)`,
  listNowEmpty: () => 'head = tail = NULL: la lista queda vacía',
  listHeadNext: (head: string) => `head = head.next (${head})`,
  listTailNextSkip: (head: string) => `tail.next = head (${head}): el ciclo salta el nodo eliminado`,
  listHeadPrevTail: (tail: string) => `head.prev = tail (${tail})`,
  listHeadPrevNull: () => 'head.prev = NULL',
  listPrevNextSkip: (after: string, before: string, value: number) =>
    `prev.next = curr.next (${after}): ${before} salta a ${value}`,
  listTailPrev: (before: string) => `tail = prev (${before})`,
  listHeadPrevTailShort: () => 'head.prev = tail',
  listCurrNextPrevPrev: (after: string, before: string) => `curr.next.prev = prev: ${after} apunta hacia atrás a ${before}`,
  listFree: (value: number) => `Se libera el nodo ${value}: ya nadie apunta a él`,
  listRemovedAt: (value: number, index: number, n: number) => `${value} eliminado de la posición ${index} · n = ${n}`,
  listFoundAt: (value: number, index: number) => `${value} encontrado en la posición ${index}`,
  listNotInList: (value: number) => `${value} no está en la lista: la lista no cambia`,
  listReverseEmpty: () => 'La lista está vacía: no hay nada que invertir',
  listReverseSingle: () => 'Con un solo nodo la lista ya está invertida',
  listSwapLinks: (value: number) => `Intercambia next y prev de curr (${value})`,
  listReverseStart: (prev: string, head: string) => `prev = ${prev}, curr = head (${head})`,
  listNextCurrNext: (next: string) => `next = curr.next (${next})`,
  listCurrNextPrev: () => 'curr.next = prev; avanzan prev y curr',
  listSwapEnds: (head: string, tail: string) => `head = ${head}, tail = ${tail}: se intercambian los extremos`,
  listReversed: (relinks: number) => `Lista invertida en O(n) · ${relinks} reasignaciones`,

  /* ---- Listas: complejidad y representaciones ---------------------------- */
  cxAccess: () => 'Acceso a i',
  cxInsertHead: () => 'Insertar al inicio',
  cxInsertTail: () => 'Insertar al final',
  cxRemoveLast: () => 'Eliminar el último',
  cxBack: () => 'Retroceder (prev)',
  listCircularNote: () => 'El recorrido se detiene al volver a head.',

  /* ---- Listas: invariantes ----------------------------------------------- */
  listLength: () => 'Longitud',
  listReachable: (n: number) => `${n} alcanzables`,
  listClosure: () => 'Cierre',
  listEnd: () => 'Fin',
  listEmptyValue: () => 'vacía',
  listOpenCycle: () => 'ciclo abierto',
  listUnexpectedCycle: () => 'ciclo inesperado',
  listTailPointer: () => 'Puntero tail',
  listLastNode: () => 'último nodo',
  listOffset: () => 'desfasado',
  listDoubleLinks: () => 'Enlaces dobles',
  listPrevBad: () => 'prev incoherente',
  listOneWay: () => 'Un sentido',
  listOnlyNext: () => 'solo next',
  listPrevPresent: () => 'prev presente',
  /* ---- Tablas hash: trazas ------------------------------------------------ */
  hashBucket: (key: number, j: number) => `Se calcula h(${key}) = ${j}: la clave pertenece a la cubeta ${j}`,
  hashSlot: (key: number, h: number) => `Se calcula h(${key}) = ${h}: el sondeo empieza en la casilla ${h}`,
  chainEmpty: (j: number) => `La cubeta ${j} está vacía: T[${j}] = NULL`,
  chainCompare: (j: number, p: number, value: number, key: number) =>
    `Cadena de la cubeta ${j}, nodo ${p}: ${value} ≠ ${key}; se sigue con next`,
  chainAppend: (key: number, j: number, len: number, n: number, m: number) =>
    `${key} se enlaza al final de la cadena de la cubeta ${j} (longitud ${len}) · α = ${n}/${m}`,
  chainFound: (key: number, j: number, p: number, comparisons: number) =>
    `${key} encontrado en la cubeta ${j}, nodo ${p}, tras ${comparisons} comparaciones`,
  chainRemoved: (key: number, j: number, n: number, m: number) =>
    `${key} se desenlaza de la cadena de la cubeta ${j}: su anterior apunta a su siguiente · α = ${n}/${m}`,
  chainNotFoundEmpty: (key: number, j: number) => `La cubeta ${j} está vacía: ${key} no está en la tabla`,
  chainNotFound: (key: number, j: number, len: number) =>
    `Fin de la cadena de la cubeta ${j}: ${key} no está en la tabla (${len} comparaciones)`,
  hashDuplicate: (key: number, j: number) => `${key} ya está en la posición ${j}: la tabla no cambia`,
  probeEmpty: (i: number, j: number) => `Sondeo ${i}: la casilla ${j} está vacía`,
  probeCollision: (i: number, j: number, other: number, key: number) =>
    `Sondeo ${i}: colisión en la casilla ${j}, ocupada por ${other} ≠ ${key}`,
  probeTombRemember: (i: number, j: number) =>
    `Sondeo ${i}: lápida en la casilla ${j}; se recuerda y se sigue sondeando para descartar duplicados`,
  probeTombAgain: (i: number, j: number) => `Sondeo ${i}: otra lápida en la casilla ${j}; se sigue sondeando`,
  probeTombSkip: (i: number, j: number) => `Sondeo ${i}: lápida en la casilla ${j}; la búsqueda continúa`,
  hashPlaced: (key: number, j: number, probes: number, n: number, m: number) =>
    `${key} se guarda en la casilla ${j} tras ${probes} sondeos · α = ${n}/${m}`,
  hashPlacedTomb: (key: number, j: number, probes: number, n: number, m: number) =>
    `${key} reutiliza la lápida de la casilla ${j} (${probes} sondeos) · α = ${n}/${m}`,
  hashNoSlot: (key: number, probes: number) =>
    `Tras ${probes} sondeos no hay casilla libre para ${key}: la tabla no cambia. Redimensiona o elimina claves`,
  hashNoSlotQuadratic: (key: number, probes: number) =>
    `Tras ${probes} sondeos no hay casilla libre para ${key}: el sondeo cuadrático solo recorre parte de la tabla y esas casillas están ocupadas (con α > 0,5 no hay garantía). Redimensiona`,
  hashFound: (key: number, j: number, probes: number) => `${key} encontrado en la casilla ${j} tras ${probes} sondeos`,
  hashNotFoundEmpty: (i: number, j: number, key: number) =>
    `Sondeo ${i}: la casilla ${j} está vacía, así que ${key} no está en la tabla`,
  hashNotFoundAll: (key: number, probes: number) => `Tras ${probes} sondeos sin encontrarlo: ${key} no está en la tabla`,
  hashTombstoned: (key: number, j: number, n: number, m: number) =>
    `${key} se sustituye por una lápida en la casilla ${j}: las búsquedas que pasaban por aquí siguen funcionando · α = ${n}/${m}`,
  hashResizeStart: (m: number, m2: number, n: number, tombs: number) =>
    `Rehash: m = ${m} → ${m2}. Se reinsertan ${n} claves con la nueva función${tombs > 0 ? ` y se descartan ${tombs} lápidas` : ''}`,
  hashMove: (key: number, j: number, probes: number) => `${key} se reinserta en la posición ${j} (${probes} sondeos)`,

  /* ---- Tablas hash: errores ---------------------------------------------- */
  hashTableFull: (n: number) => `La tabla está llena (${n} claves): redimensiona o elimina alguna antes de insertar.`,
  hashChainLimit: (max: number) => `La tabla admite como máximo ${max} claves: elimina alguna antes de insertar.`,
  hashEmptyRemove: () => 'La tabla está vacía: inserta una clave antes de eliminar.',
  hashResizeMax: (max: number) => `La capacidad no puede superar ${max} casillas: elimina claves en lugar de redimensionar.`,

  /* ---- Tablas hash: complejidad e invariantes ----------------------------- */
  cxHashSearch: () => 'Buscar (promedio)',
  cxHashInsert: () => 'Insertar (promedio)',
  cxHashRemove: () => 'Eliminar (promedio)',
  cxHashWorst: () => 'Peor caso',
  cxHashResize: () => 'Redimensionar',
  hashSizeCheck: () => 'Tamaño',
  hashKeysCount: (n: number) => `${n} claves`,
  hashUnique: () => 'Claves únicas',
  hashNoDuplicates: () => 'sin duplicados',
  hashDuplicates: () => 'duplicadas',
  hashReachable: () => 'Alcanzables',
  hashFromHome: () => 'desde h(k)',
  hashInHomeBucket: () => 'en su cubeta',
  hashLost: () => 'clave perdida',
  hashLoad: () => 'Factor de carga',
  hashAlphaVs: (alpha: number, max: number) =>
    `α = ${alpha.toFixed(2).replace('.', ',')} ${alpha <= max ? '≤' : '>'} ${max.toFixed(1).replace('.', ',')}`,
  hashTombsCheck: () => 'Lápidas',
  hashTombsCount: (n: number) => `${n} contadas`,
  /* ---- Grafos: BFS y DFS --------------------------------------------------- */
  gsBfsStart: (s: string) => `Encolar el origen ${s} con d(${s}) = 0`,
  gsDequeue: (u: string, d: number, queue: string) => `Desencolar ${u} (d = ${d}) y examinar sus vecinos · cola: ${queue}`,
  gsEnqueue: (u: string, v: string, d: number) => `${u} → ${v}: ${v} es nuevo; descubrirlo con d(${v}) = ${d} y encolarlo`,
  gsSeen: (u: string, v: string) => `${u} → ${v}: ${v} ya está descubierto; se descarta la arista`,
  gsDfsStart: (s: string, t: number) => `Visitar el origen ${s} y apilarlo · d(${s}) = ${t}`,
  gsDescend: (u: string, v: string, t: number) => `${u} → ${v}: ${v} es nuevo; descender y apilarlo · d(${v}) = ${t}`,
  gsFinish: (u: string, t: number, back: string) => `${u} no tiene vecinos nuevos: terminarlo con f(${u}) = ${t} y volver a ${back}`,
  gsFinishRoot: (u: string, t: number) => `${u} no tiene vecinos nuevos: terminarlo con f(${u}) = ${t}; la pila queda vacía`,
  gsDone: (order: string, unreached: number) =>
    unreached === 0
      ? `Recorrido terminado · orden de visita: ${order}`
      : `Recorrido terminado · orden de visita: ${order} · ${unreached} sin alcanzar desde el origen`,
};

export type LibTexts = typeof lib;
