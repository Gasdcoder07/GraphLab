import type { LessonTheory } from '../lessons';

export const stacks: Record<string, LessonTheory> = {
  pila: {
    lead: 'Una pila es un TAD de acceso por un único extremo, el tope (`top`): el último elemento en entrar es el primero en salir (LIFO).',
    recall: 'En las listas (2.2 y 2.3), insertar y borrar en `head` cuesta `O(1)`. Una pila es ese extremo convertido en contrato: solo se permite trabajar ahí.',
    sections: [
      {
        title: 'Operaciones',
        body: [
          'Como todo TAD (1.1), la pila fija qué hace cada operación, no cómo. En las implementaciones de este tema cuestan `O(1)`; en arreglo dinámico, `push` es `O(1)` amortizado (3.2).',
          'Sacar o consultar en una pila vacía es un error de subdesbordamiento.',
        ],
        code: [
          'push(v): añade v en el tope',
          'pop():   quita y devuelve el tope',
          'peek():  devuelve el tope sin quitarlo',
        ],
      },
      {
        title: 'Sobre una lista simple',
        body: [
          'El tope es `head`: apilar es insertar al inicio y desapilar es borrar el primer nodo. Ninguna de las dos recorre la lista, así que el coste no depende del tamaño.',
          'El extremo `tail` no sirve como tope: borrar el último obliga a buscar el penúltimo (2.3).',
        ],
        code: [
          'push(v):',
          '    nuevo.next = top; top = nuevo',
          'pop():',
          '    si top = NULL: pila vacía',
          '    v = top.valor; top = top.next',
          '    devolver v',
        ],
      },
    ],
    tryIt: [
      'El laboratorio tiene preparado `Apilar` con el valor 30: ejecútalo y observa que el nodo nuevo pasa a ser `top`.',
      'Ejecuta `Desapilar` dos veces: salen 30 y 3, los últimos que entraron, en orden inverso.',
      'Mira `saltos 0` en la última operación de `Análisis`: ninguna operación recorre la lista.',
    ],
  },
  'pila-arreglo': {
    lead: 'Una pila sobre arreglo guarda los elementos en posiciones contiguas y usa un índice como tope. No gasta un puntero por elemento, pero el arreglo tiene capacidad.',
    recall: 'El arreglo dinámico (1.4) ya añadía al final en `O(1)` amortizado. Aquí ese final es el tope de la pila (3.1) y solo se toca ese extremo.',
    sections: [
      {
        title: 'Tope como índice',
        body: [
          'Con capacidad `m`, los elementos ocupan `A[0 … top]`: hay `top + 1` y la pila vacía tiene `top = −1`.',
          'Apilar escribe en `A[top + 1]` y desapilar mueve el índice: `O(1)` y sin reservar memoria por elemento.',
          'Otros textos definen `top` como la primera casilla libre. Aquí, como en el laboratorio, es la del último elemento.',
        ],
        code: [
          'push(v):',
          '    si top = m − 1: llena',
          '    top = top + 1; A[top] = v',
          'pop():',
          '    si top = −1: vacía',
          '    v = A[top]; top = top − 1',
          '    devolver v',
        ],
      },
      {
        title: 'Desbordamiento y crecimiento',
        body: [
          'Si el arreglo está lleno, una implementación fija falla (desbordamiento). Una dinámica reserva otro del doble y copia los `n` elementos: esa inserción cuesta `O(n)`.',
          'Desde la duplicación anterior han entrado al menos `n/2` elementos. Repartida entre ellos, la copia suma un coste constante a cada uno: `push` es `O(1)` amortizado (1.2).',
          'En el laboratorio la capacidad crece 4 → 8 → 16 y ahí se detiene. Al desapilar no se reduce.',
        ],
      },
    ],
    tryIt: [
      'El arreglo de ejemplo está lleno (4/4): ejecuta `Apilar` con el 30 y sigue los pasos de crecer, copiar y escribir.',
      'Apila otro valor: ahora es una sola escritura, sin copias.',
      'Compara `escrituras` y `copias` en `Análisis` entre las dos operaciones.',
    ],
  },
  cola: {
    lead: 'Una cola atiende por orden de llegada: se entra por el final y se sale por el frente (FIFO).',
    recall: 'La pila (3.1) usa un solo extremo de la lista. La cola usa los dos: entra por `tail` (2.2) y sale por `head` (2.3).',
    sections: [
      {
        title: 'Operaciones',
        code: [
          'enqueue(v): añade v al final',
          'dequeue():  quita y devuelve el frente',
          'peek():     devuelve el frente sin quitarlo',
        ],
      },
      {
        title: 'Sobre una lista con head y tail',
        body: [
          'El frente es `head` y el final es `tail`; el laboratorio los marca como `front` y `rear`. Encolar y desencolar son `O(1)` porque se conocen los dos extremos.',
          'Al revés no funcionaría: sacar por `tail` en una lista simple obliga a recorrerla para encontrar el penúltimo.',
          'La cola vacía es el caso especial: el primer nodo es a la vez `head` y `tail`, y al sacar el último ambos vuelven a `NULL`.',
        ],
        code: [
          'enqueue(v):',
          '    si head = NULL: head = nuevo',
          '    si no: tail.next = nuevo',
          '    tail = nuevo',
          'dequeue():',
          '    si head = NULL: cola vacía',
          '    v = head.valor; head = head.next',
          '    si head = NULL: tail = NULL',
          '    devolver v',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Encolar` con el 30 preparado: entra por `rear`.',
      'Ejecuta `Desencolar`: sale el 12, el primero que entró.',
      'Mira `Orden de salida` en `Análisis`: es el mismo orden de llegada.',
    ],
  },
  'cola-circular': {
    lead: 'En un arreglo, avanzar el frente deja casillas libres atrás, y desplazar los elementos para recuperarlas cuesta `O(n)`. La cola circular las reutiliza recorriendo el arreglo en círculo.',
    recall: 'La cola (3.3) sacaba por el frente y añadía por el final en `O(1)`. Sobre un arreglo contiguo (1.3) no hay punteros: los dos extremos son índices que dan la vuelta.',
    sections: [
      {
        title: 'front, size y rear',
        body: [
          '`m` es la capacidad y `x mod m`, el resto de dividir `x` entre `m`: tras la casilla `m − 1` se vuelve a la 0.',
          'Se guardan `front` y `size`. Aquí `rear` es la siguiente casilla libre, no el último elemento como en la cola sobre lista, y se calcula:',
        ],
        code: [
          'rear = (front + size) mod m',
          'enqueue(v):',
          '    si size = m: llena',
          '    A[rear] = v; size = size + 1',
          'dequeue():',
          '    si size = 0: vacía',
          '    v = A[front]',
          '    front = (front + 1) mod m',
          '    size = size − 1; devolver v',
        ],
      },
      {
        title: 'Llena frente a vacía',
        body: [
          'Si solo se guardan `front` y `rear`, la cola llena y la vacía tienen `front = rear`: hay `m + 1` tamaños posibles y solo `m` distancias entre los dos índices.',
          'Dos soluciones: guardar `size`, como el laboratorio, o dejar siempre una casilla libre y admitir como máximo `m − 1` elementos.',
        ],
      },
    ],
    tryIt: [
      'El ejemplo empieza en `front = 5` y ya da la vuelta: los elementos ocupan `[5]`, `[6]`, `[7]` y `[0]`.',
      'Ejecuta `Encolar` con el 30: el primer paso calcula `rear` con la fórmula y lo coloca en `[1]`.',
      'Encola hasta llenarla y observa que `Encolar` se deshabilita: `size = m`.',
    ],
  },
  deque: {
    lead: 'Una deque (doble cola) permite añadir y sacar por los dos extremos. Generaliza a la pila y a la cola.',
    recall: 'La pila (3.1) usa un extremo y la cola (3.3) reparte entrada y salida. La deque permite todo en ambos, y para eso la lista necesita `prev` (2.5).',
    sections: [
      {
        title: 'Sobre una lista doble',
        body: [
          'Con enlaces `prev`, sacar del final llega al penúltimo por `tail.prev` sin recorrer. Así las cuatro operaciones son `O(1)`.',
          'No es la única opción: un arreglo circular (3.4) también sirve, retrocediendo `front` con `mod m`. `ArrayDeque` de Java usa un arreglo, no nodos.',
        ],
        code: [
          'pushFront(v): insertar antes de head',
          'pushBack(v):  insertar tras tail',
          'popFront():   borrar head',
          'popBack():    borrar tail',
        ],
      },
      {
        title: 'Usos',
        body: [
          'Usada solo por un extremo es una pila; entrando por uno y saliendo por el otro, una cola.',
          'Sirve para ventanas deslizantes (entra el dato nuevo, sale el más antiguo) e historiales con límite.',
          'En el robo de trabajo, cada procesador apila y saca sus tareas por un extremo de su deque, y uno ocioso le roba por el otro.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Añadir al frente` con el 4 preparado: pasa a ser `front`.',
      'Ejecuta `Sacar del final` y mira el primer paso: llega a `prev` por `curr.prev`, sin recorrer.',
      'Compara con la lección 2.3: en una lista simple, borrar el último sí recorre.',
    ],
  },
  aplicaciones: {
    lead: 'Pilas y colas aparecen en cuanto un problema tiene que recordar «lo pendiente» en orden inverso o en orden de llegada.',
    recall: 'La pila (3.1) devuelve primero lo último guardado y la cola (3.3), lo más antiguo. Aquí esa diferencia decide qué estructura resuelve cada problema.',
    sections: [
      {
        title: 'Paréntesis balanceados',
        body: [
          'El último paréntesis abierto es el primero que debe cerrarse: es un orden LIFO. Cada apertura se apila y cada cierre debe emparejar con el tope.',
          'Falla si un cierre no coincide, si llega con la pila vacía o si al final quedan aperturas. Cuesta `O(n)`: cada carácter se procesa una vez.',
        ],
        code: [
          'para c en texto:',
          '    si c abre: push(c)',
          '    si c cierra:',
          '        si vacía: error',
          '        si pop() no empareja: error',
          'correcto si la pila queda vacía',
        ],
      },
      {
        title: 'Notación postfija',
        body: [
          'El operador va detrás de sus operandos. Cada número se apila; cada operador saca primero `b` (el derecho), después `a`, y apila `a op b`.',
          'El orden importa en la resta y la división. No hacen falta paréntesis ni precedencias. En cada `[ ]`, el tope queda a la derecha.',
        ],
        code: ['3 4 + 2 ×', '  →  [3] [3 4] [7] [7 2] [14]', '9 4 −', '  →  [9] [9 4] [5]'],
      },
      {
        title: 'Adelanto: recorrido en anchura',
        body: [
          'Un grafo es un conjunto de vértices unidos por aristas (7.1). BFS lo visita por niveles: los vecinos descubiertos esperan en una cola, en orden de llegada (7.4).',
          'Con una pila, y marcando cada vértice al sacarlo en vez de al meterlo, el recorrido pasa a ser en profundidad (7.5).',
        ],
      },
    ],
    tryIt: [
      'Pulsa `Limpiar` y evalúa `3 4 + 2 ×`: apila 3 y 4, desapila los dos, apila 7, apila 2, desapila los dos y apila 14.',
      'Pulsa `Limpiar` y comprueba `( [ ] )` con `(` = 1 y `[` = 2: apila 1 y 2; al cerrar `]` sale 2 y al cerrar `)` sale 1. La pila queda vacía.',
      'Comprueba `( [ ) ]`: apila 1 y 2; al leer `)`, `Consultar` muestra 2 en el tope, que no empareja.',
    ],
  },
};
