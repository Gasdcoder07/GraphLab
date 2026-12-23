import type { LessonTheory } from '../lessons';

export const lists: Record<string, LessonTheory> = {
  'lista-simple': {
    lead: 'Una lista enlazada guarda cada valor en un nodo independiente y une los nodos con punteros. No necesita memoria contigua: el orden lo dan los enlaces, no las posiciones.',
    recall: 'En 1.5 un puntero guardaba la dirección de otro dato. Aquí cada nodo usa uno para señalar al siguiente, en lugar de la posición contigua de un arreglo (1.3).',
    sections: [
      {
        title: 'Nodo y head',
        body: [
          'Cada nodo tiene dos campos: el `valor` y `next`, la dirección del nodo siguiente. La lista solo conoce su primer nodo, `head`; el último apunta a `NULL`.',
          'Muchas implementaciones guardan también `tail`, el último nodo, para insertar al final sin recorrer la lista.',
        ],
        code: ['struct Nodo { int valor; Nodo* next; }', 'head → 12 → 7 → 25 → 3 → 18 → NULL'],
      },
      {
        title: 'Recorrido',
        body: [
          'Para visitar los nodos se sigue la cadena desde `head` con un puntero auxiliar `curr` hasta llegar a `NULL`. Llegar a la posición i (contando desde 0) cuesta i saltos: no hay acceso directo por índice. Leer esa posición es `O(i)`, `O(n)` en el peor caso.',
        ],
        code: ['curr = head', 'mientras curr ≠ NULL:', '    visitar(curr.valor)', '    curr = curr.next'],
      },
    ],
    tryIt: [
      'Activa `Direcciones` en la cabecera y ejecuta `Insertar · Al inicio` con el 4: el nodo nuevo va primero aunque su dirección, `0x160`, es la mayor. El orden lo dan los punteros.',
      'Ejecuta `Buscar` con el valor 3 y sigue con `→` cómo avanza `curr` nodo a nodo.',
      'Abre `Representaciones` › `Memoria` y comprueba que cada `next` coincide con la dirección del nodo siguiente.',
    ],
  },
  insertar: {
    lead: 'Insertar es crear un nodo y reasignar los punteros justo en el orden correcto: si se pisa un enlace antes de copiarlo, se pierde el resto de la lista.',
    recall: 'En un arreglo, insertar en medio obliga a desplazar elementos (1.3). En la lista de 2.1 no se mueve ningún dato: se reasignan enlaces, aunque antes haya que llegar al sitio.',
    sections: [
      {
        title: 'Al inicio · O(1)',
        body: [
          'El nuevo nodo apunta al antiguo primero y pasa a ser `head`. No depende de la longitud.',
          'Si la lista estaba vacía, el nuevo nodo es también el último: `tail` debe apuntarle.',
        ],
        code: [
          'nuevo.next = head',
          'head = nuevo',
          'si tail = NULL: tail = nuevo',
        ],
      },
      {
        title: 'Al final · O(1) con tail',
        body: [
          'Con puntero `tail` basta enlazar el último nodo con el nuevo. Sin `tail` hay que recorrer la lista entera para encontrar el último: `O(n)`.',
          'El nodo nuevo nace con `next = NULL`. En una lista vacía no hay último que enlazar: `head` y `tail` apuntan al nuevo.',
        ],
        code: [
          'si tail = NULL:',
          '    head = nuevo',
          'si no:',
          '    tail.next = nuevo',
          'tail = nuevo',
        ],
      },
      {
        title: 'En posición i · O(i)',
        body: [
          'Se avanza `curr` con i − 1 saltos hasta la posición i − 1 y se enlaza el nuevo entre `curr` y su sucesor. El orden importa: primero `nuevo.next`, después `curr.next`.',
          'Esto vale para 0 < i ≤ n. La posición 0 es insertar al inicio. Si i = n, el nuevo nodo queda último y hay que mover `tail`.',
        ],
        code: [
          'nuevo.next = curr.next',
          'curr.next = nuevo',
          'si curr = tail: tail = nuevo',
        ],
      },
    ],
    tryIt: [
      'El laboratorio tiene preparado `Insertar · Al final` con el valor 30: ejecútalo y cuenta los reenlaces en `Análisis`.',
      'Cambia a `Al inicio` con otro valor: otra vez 2 reenlaces y 0 saltos. Al inicio nunca hace falta recorrer; al final, solo porque existe `tail`.',
      'Prueba `En posición` 3: `curr` da 2 saltos antes de enlazar, y serían más en posiciones posteriores.',
    ],
  },
  'buscar-eliminar': {
    lead: 'Buscar en una lista es lineal: no hay orden ni índice que permita saltar. Eliminar es buscar el nodo y puentearlo desde su predecesor.',
    recall: 'El recorrido con `curr` de 2.1 sirve para buscar, con mejor y peor caso como en 1.2. Para borrar se añade un segundo puntero, porque hay que modificar el enlace anterior, igual que al insertar (2.2).',
    sections: [
      {
        title: 'Búsqueda lineal · O(n)',
        body: [
          'Se compara cada nodo con el valor buscado desde `head`, hasta encontrarlo o llegar a `NULL`. En el peor caso (valor ausente o al final) se comparan los n nodos.',
        ],
      },
      {
        title: 'Eliminar por valor o por posición',
        body: [
          'En una lista simple el nodo no conoce a su predecesor, así que el recorrido lleva dos punteros: `prev` y `curr`. Al encontrar el nodo, `prev` salta por encima de él.',
          'Si el nodo es `head` no hay `prev`: se mueve `head` al siguiente. Si es `tail`, hay que hacer `tail = prev`. Si era el único, `head` y `tail` quedan en `NULL`.',
          'Borrar el último sigue siendo `O(n)` aunque exista `tail`: hay que recorrer la lista para dar con el penúltimo. Por valor se borra solo la primera aparición.',
        ],
        code: [
          'si curr = head:',
          '    head = curr.next',
          'si no:',
          '    prev.next = curr.next',
          'si curr = tail: tail = prev',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Eliminar · Por valor` con el 25 preparado y observa el par `prev` / `curr` en cada paso.',
      'Elimina el 12 (`head`) y después el 18 (`tail`): en `Análisis`, el primero no da saltos y el segundo recorre hasta el penúltimo.',
      'Busca un valor que no esté: el recorrido termina en `NULL` tras n comparaciones.',
    ],
  },
  invertir: {
    lead: 'Invertir una lista in situ es el ejercicio clásico de punteros: se da la vuelta a cada `next` en una sola pasada, sin crear nodos.',
    recall: 'Se reutiliza el par `prev` / `curr` de 2.3 y la regla de 2.2: copiar un enlace antes de pisarlo. Aquí cambian todos los enlaces, no uno.',
    sections: [
      {
        title: 'Tres punteros',
        body: [
          'En cada paso se guarda el siguiente nodo antes de romper el enlace, se apunta el nodo actual hacia atrás y se avanzan los dos punteros. Al terminar, `prev` es la nueva cabeza.',
        ],
        code: [
          'prev = NULL; curr = head',
          'mientras curr ≠ NULL:',
          '    next = curr.next',
          '    curr.next = prev',
          '    prev = curr; curr = next',
          'tail = head; head = prev',
        ],
      },
      {
        title: 'Coste',
        body: ['`O(n)` en tiempo, porque cada nodo se visita una vez, y `O(1)` en memoria extra, porque solo se usan tres punteros auxiliares.',
          'El mismo código sirve para la lista vacía y la de un solo nodo: el resultado es la propia lista.'],
      },
    ],
    tryIt: [
      'Ejecuta `Invertir` y avanza paso a paso con `→`: observa cómo se desplazan `prev`, `curr` y `next`.',
      'Fíjate en que `next` se guarda antes de `curr.next = prev`; sin él se perdería el resto de la lista.',
      'Invierte otra vez: la lista vuelve al orden original.',
    ],
  },
  'lista-doble': {
    lead: 'Una lista doble añade a cada nodo un enlace `prev` al anterior. Cuesta un puntero más por nodo, pero permite recorrer en los dos sentidos y desenlazar un nodo sin buscar su predecesor.',
    recall: 'En 2.3 borrar exigía arrastrar `prev` durante el recorrido. La lista doble guarda ese dato dentro de cada nodo, a cambio de más memoria.',
    sections: [
      {
        title: 'Enlaces prev',
        body: ['El invariante es que los enlaces sean simétricos: si `a.next = b`, entonces `b.prev = a`. `head.prev` y `tail.next` son `NULL`.'],
        code: ['NULL ← 12 ⇄ 7 ⇄ 25 ⇄ 3 ⇄ 18 → NULL'],
      },
      {
        title: 'Borrado O(1) con referencia',
        body: [
          'Con una referencia al nodo, borrarlo son dos reasignaciones: su anterior y su siguiente se apuntan entre sí. Si falta uno de los dos, se mueve `head` o `tail`.',
          'Borrar el último pasa a ser `O(1)`: el penúltimo es `tail.prev`.',
          'Borrar por posición o por valor sigue costando `O(n)`: primero hay que encontrar el nodo. Para una posición se puede empezar desde el extremo más cercano; el laboratorio empieza siempre en `head`.',
        ],
        code: [
          'si curr = head:',
          '    head = curr.next',
          'si no:',
          '    curr.prev.next = curr.next',
          'si curr = tail:',
          '    tail = curr.prev',
          'si no:',
          '    curr.next.prev = curr.prev',
        ],
      },
      {
        title: 'Insertar: cuatro enlaces',
        body: [
          'Para insertar entre `curr` y su sucesor se escriben cuatro enlaces. `curr.next` se cambia al final: hasta entonces es el camino de `curr` al sucesor.',
          'En los extremos falta un vecino: se omite su enlace y se actualiza `head` o `tail`.',
        ],
        code: [
          'nuevo.prev = curr',
          'nuevo.next = curr.next',
          'curr.next.prev = nuevo',
          'curr.next = nuevo',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Eliminar · Por posición` con la posición 2 preparada: tras 2 saltos, el desenlace son 2 reenlaces, uno por cada vecino.',
      'Abre `Representaciones` › `Recorridos`: la lista doble se puede leer hacia atrás.',
      'Elimina después la posición 3, ahora la última: el nuevo `tail` sale de `curr.prev`. El laboratorio aun así salta desde `head`; partiendo de `tail`, el borrado sería `O(1)`.',
    ],
  },
  circulares: {
    lead: 'En una lista circular el último nodo no apunta a `NULL` sino a `head`. No hay final natural, así que los recorridos terminan al volver al punto de partida.',
    recall: 'Los recorridos de 2.1 terminaban en `NULL`. Al cerrar el ciclo, cambian la condición de parada y las inserciones en los extremos de 2.2.',
    sections: [
      {
        title: 'Cierre en lugar de NULL',
        body: [
          'En la circular simple (CSLL) se cumple `tail.next = head`; en la doble (CDLL), además `head.prev = tail`. Una lista de un nodo apunta a sí misma.',
        ],
        code: [
          'si head = NULL: terminar',
          'curr = head',
          'repetir:',
          '    visitar(curr.valor)',
          '    curr = curr.next',
          'hasta curr = head',
        ],
      },
      {
        title: 'Insertar y borrar al inicio',
        body: [
          'Además de enlazar el nuevo nodo con el antiguo `head`, hay que actualizar el cierre: `tail.next` debe apuntar al nuevo primero. Con `tail` es `O(1)`; sin él habría que recorrer el ciclo para hallar el último.',
          'Al borrar `head` ocurre lo mismo: `tail.next` pasa al segundo nodo. Si era el único, `head` y `tail` quedan en `NULL`. La CDLL actualiza además los `prev`.',
          'Es útil para recorridos en bucle, como los turnos rotativos.',
        ],
        code: [
          'si head = NULL:',
          '    nuevo.next = nuevo',
          '    head = tail = nuevo',
          'si no:',
          '    nuevo.next = head',
          '    tail.next = nuevo',
          '    head = nuevo',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar · Al inicio` con el valor 4 preparado: observa el paso que reasigna `tail.next`.',
      'Busca un valor ausente: el recorrido se detiene al volver a `head`, no en `NULL`.',
      'Abre `Representaciones` › `Notación` para ver el cierre escrito.',
    ],
  },
  'lista-vs-arreglo': {
    lead: 'Lista y arreglo guardan una secuencia, pero con contratos de coste opuestos. Elegir bien depende de qué operación domina: acceso por índice o inserción y borrado en los extremos.',
    recall: 'Se juntan los costes del arreglo estático y dinámico (1.3, 1.4) con los de las listas simples y dobles de este tema.',
    sections: [
      {
        title: 'Costes comparados',
        body: [
          'Las dos listas guardan `head` y `tail`. Los costes son de peor caso, salvo el amortizado (1.4).',
          'Insertar en posición cuesta `O(n)` en la lista por el recorrido: con el nodo anterior ya localizado, enlazar es `O(1)`.',
        ],
        table: {
          head: ['Operación', 'Arreglo dinámico', 'Lista simple (con tail)', 'Lista doble'],
          rows: [
            ['Acceso por índice', 'O(1)', 'O(n)', 'O(n)'],
            ['Insertar al inicio', 'O(n)', 'O(1)', 'O(1)'],
            ['Eliminar el primero', 'O(n)', 'O(1)', 'O(1)'],
            ['Insertar al final', 'O(1) amortizado', 'O(1)', 'O(1)'],
            ['Insertar en posición', 'O(n)', 'O(n)', 'O(n)'],
            ['Eliminar el último', 'O(1)', 'O(n)', 'O(1)'],
            ['Eliminar con referencia al nodo', '—', 'O(n)', 'O(1)'],
            ['Buscar un valor', 'O(n)', 'O(n)', 'O(n)'],
            ['Memoria extra', 'capacidad libre', '1 puntero por nodo', '2 punteros por nodo'],
          ],
        },
      },
      {
        title: 'Localidad de memoria',
        body: [
          'La caché es una memoria pequeña y rápida junto al procesador. No trae datos sueltos, sino bloques contiguos (líneas de caché): al leer un elemento de un arreglo llegan también sus vecinos.',
          'Los nodos de una lista pueden estar dispersos, y cada salto `curr = curr.next` puede fallar en caché. Por eso, con el mismo `O(n)`, recorrer un arreglo suele ser más rápido.',
          'La diferencia depende de dónde quedaron los nodos y del tamaño: una lista corta cabe entera en la caché.',
        ],
      },
      {
        title: 'Cuándo elegir cada una',
        body: [
          'Arreglo: acceso aleatorio, recorridos frecuentes, tamaño conocido o crecimiento al final.',
          'Lista: inserciones y borrados frecuentes en los extremos o junto a un nodo ya localizado, y cuando no se quiere copiar todo al crecer. Con ella se pueden implementar pilas y colas (tema 03) y el encadenamiento de las tablas hash (4.2).',
        ],
      },
    ],
    tryIt: [],
  },
};
