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
  heapOrderOk: (a: Key, b: Key) => `${k(a)} no supera a ${k(b)}: el orden ya cumple`,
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
};

export type LibTexts = typeof lib;
