import type { LessonTheory } from '../lessons';

export const heaps: Record<string, LessonTheory> = {
  'arbol-completo': {
    lead: 'Un heap binario es un árbol completo guardado en un arreglo sin punteros: la posición de cada clave basta para saber quién es su padre y quiénes sus hijos.',
    recall:
      'En 5.1 cada nodo de un árbol binario tenía punteros `izq` y `der`, y la altura era al menos `⌊log₂ n⌋`. Aquí se fija la forma que alcanza esa cota y los punteros se cambian por índices de un arreglo (1.3).',
    sections: [
      {
        title: 'Árbol completo',
        body: [
          'Todos los niveles están llenos salvo el último, que se llena de izquierda a derecha. Si se numeran por niveles, las `n` claves ocupan las posiciones `0 … n − 1` de un arreglo, sin huecos.',
          'Con altura `h` hay entre `2^h` y `2^(h+1) − 1` nodos, así que la altura es exactamente `h = ⌊log₂ n⌋` (con `n ≥ 1`).',
        ],
      },
      {
        title: 'Navegación por índices',
        body: [
          'Con la raíz en `[0]`, las relaciones son aritmética pura. La raíz no tiene padre y un hijo existe solo si su índice es menor que `n`.',
          'Un nodo es hoja si `2i + 1 ≥ n`. Por eso el último nodo interno es `⌊n/2⌋ − 1`. Muchos libros ponen la raíz en `[1]` y usan `⌊i/2⌋`, `2i` y `2i + 1`.',
        ],
        code: [
          'padre(i) = ⌊(i − 1) / 2⌋   (i > 0)',
          'izq(i)   = 2i + 1',
          'der(i)   = 2i + 2',
          'último interno: ⌊n/2⌋ − 1',
          'hojas: ⌊n/2⌋ … n − 1',
        ],
      },
      {
        title: 'Propiedad de heap',
        body: [
          'En un min-heap cada padre es menor o igual que sus hijos, así que el mínimo está siempre en `[0]`. En un max-heap es al revés. Entre hermanos no hay ningún orden.',
          'El orden solo se garantiza a lo largo de cada camino desde la raíz. Buscar una clave cualquiera cuesta `O(n)`, porque puede estar en cualquier rama: un heap no sustituye a un BST (5.3).',
        ],
      },
    ],
    tryIt: [
      'Pasa el cursor por un nodo del árbol: se resalta su celda en el arreglo, y al revés.',
      'Mira `Navegación en el arreglo` en `Análisis`: calcula padre e hijos de la posición bajo el cursor.',
      'Comprueba que cada clave es menor que las de sus hijos, pero que dos hermanos no siguen un orden: en `[1]` está el 3 y en `[2]` el 2.',
    ],
  },
  insertar: {
    lead: 'Insertar mantiene la forma completa colocando la clave en la primera posición libre, y después restaura el orden subiéndola (sift-up).',
    recall:
      'La primera posición libre del árbol completo (6.1) es `A[n]`, así que añadir la clave es el `push` de un arreglo dinámico (1.4). Lo nuevo es reparar el orden usando `padre(i)`.',
    sections: [
      {
        title: 'Sift-up',
        body: [
          'La clave nueva entra en `[n]`. Mientras sea más prioritaria que su padre (menor en un min-heap, mayor en un max-heap), se intercambian.',
        ],
        code: ['A[n] = k; i = n; n = n + 1', 'mientras i > 0 y A[i] < A[padre(i)]:', '    intercambiar A[i], A[padre(i)]', '    i = padre(i)'],
      },
      {
        title: 'Por qué funciona',
        body: [
          'La única violación posible está entre la clave que sube y su padre. Al intercambiarlos, el valor que baja ya era válido para ese subárbol y la clave que sube también es válida para el otro hijo.',
          'Cuando la clave no supera a su padre, o llega a la raíz, no queda ninguna violación.',
        ],
      },
      {
        title: 'Peor caso y promedio',
        body: [
          'Cada intercambio sube un nivel: el peor caso es `Θ(log n)`, por ejemplo al insertar un nuevo mínimo en un min-heap. Si el arreglo tiene que crecer, la cota pasa a ser amortizada (1.4).',
          'Con clave y heap aleatorios, los intercambios esperados no pasan de una constante, cerca de 1,61 (Porter y Simon, 1975): `O(1)`. Es una hipótesis sobre los datos, no una garantía.',
        ],
      },
    ],
    tryIt: [
      'El laboratorio tiene preparado `Insertar` con la clave 0: ejecútalo y sigue cómo sube hasta la raíz.',
      'Inserta el 99: entra en la primera posición libre y no sube nada.',
      'Compara los intercambios en `Análisis` con la altura `h`: nunca la superan.',
    ],
  },
  'extraer-raiz': {
    lead: 'Extraer la raíz devuelve el máximo (o el mínimo) y repara el heap con el último elemento, que baja hasta su sitio (sift-down).',
    recall:
      'La forma completa (6.1) solo permite quitar la última posición, no la raíz. Se mueve esa última clave a `[0]` y se repara como en 6.2, pero hacia abajo y eligiendo entre dos hijos.',
    sections: [
      {
        title: 'Sift-down',
        body: [
          'Se guarda la raíz, el último elemento pasa a `[0]` y se compara con sus dos hijos: si alguno es más prioritario, se intercambia con el mejor de ellos. Se repite hasta que no haya hijo mejor o se llegue a una hoja.',
          '«Mejor» significa más prioritario, y solo cuentan los hijos con índice menor que `n`. Con una sola clave, el heap queda vacío.',
        ],
        code: [
          'si n = 0: error',
          'raíz = A[0]; A[0] = A[n − 1]; n = n − 1',
          'i = 0',
          'mientras algún hijo de i sea mejor que A[i]:',
          '    m = el mejor hijo',
          '    intercambiar A[i], A[m]; i = m',
          'devolver raíz',
        ],
      },
      {
        title: 'Coste',
        body: [
          'Cada nivel cuesta hasta dos comparaciones y hay `⌊log₂ n⌋` niveles: `O(log n)` en el peor caso. La clave movida venía del fondo, así que suele bajar mucho.',
          'Es la operación central de la cola de prioridad y de heapsort.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Extraer raíz` sobre el max-heap preparado: sale el 9, el 1 pasa a `[0]` y baja cambiándose con el 8 y después con el 4.',
      'Fíjate en que siempre elige el hijo mayor: con el menor, el otro hijo quedaría por encima de su nuevo padre.',
      'Extrae varias veces seguidas: las raíces salen en orden descendente.',
    ],
  },
  heapify: {
    lead: 'Construir un heap insertando las claves una a una cuesta `Θ(n log n)` en el peor caso. El método de Floyd lo hace en `O(n)` hundiendo los nodos internos de abajo arriba.',
    recall:
      'Se reutiliza el sift-down de 6.3, ahora sobre cada nodo interno. Insertar `n` veces (6.2) hace subir a las muchas claves del fondo; aquí las muchas apenas bajan.',
    sections: [
      {
        title: 'Heapify de abajo arriba',
        body: [
          'Las hojas, de `⌊n/2⌋` a `n − 1`, ya son heaps de un elemento. Se recorren los nodos internos de `⌊n/2⌋ − 1` hasta `0` y cada uno se hunde con sift-down dentro de su subárbol.',
          'El orden importa: al llegar a `i`, sus dos subárboles ya son heaps, que es lo que sift-down necesita.',
        ],
        code: ['para i = ⌊n/2⌋ − 1 hasta 0:', '    sift-down(i)'],
      },
      {
        title: 'Por qué es O(n)',
        body: [
          'Un nodo de altura `h` baja como mucho `h` niveles, y casi todos los nodos están abajo. Con un árbol lleno de `n = 15` claves:',
        ],
        table: {
          head: ['Altura h', 'Nodos', 'Intercambios máx.'],
          rows: [
            ['0 (hojas)', '8', '0'],
            ['1', '4', '4'],
            ['2', '2', '4'],
            ['3 (raíz)', '1', '3'],
          ],
        },
      },
      {
        title: 'La demostración',
        body: [
          'Si `n = 2^(H+1) − 1`, hay `2^(H−h)` nodos de altura `h`. Al sumar `h` por cada nodo sale menos de `n`.',
          'Para cualquier `n` se mantiene: como mucho `n` intercambios y `2n` comparaciones. Es `O(n)`, aunque un sift-down aislado cueste `O(log n)`.',
          'Con claves en orden aleatorio, insertar una a una también es lineal en promedio. Floyd lo garantiza en el peor caso.',
        ],
        code: ['Σ h · 2^(H−h)   (h = 0 … H)', '= 2^(H+1) − H − 2', '= n − H − 1  <  n'],
      },
    ],
    tryIt: [
      'El campo de `Construir` trae diez valores desordenados: ejecútalo y observa el anillo discontinuo en la raíz del subárbol que se hunde.',
      'Cuenta los pasos `Hundir`: empiezan en `[4]` y terminan en la raíz.',
      'Deja el campo vacío y vuelve a construir: el arreglo ya es un heap y no hay intercambios.',
    ],
  },
  'cola-prioridad': {
    lead: 'Una cola de prioridad es un TAD: insertar un elemento con prioridad y sacar siempre el más prioritario. El heap es su implementación habitual.',
    recall:
      'Una cola (3.3) atiende por orden de llegada; aquí manda la prioridad. Las dos operaciones son las ya vistas: insertar con sift-up (6.2) y extraer la raíz (6.3).',
    sections: [
      {
        title: 'Comparación de implementaciones',
        table: {
          head: ['Implementación', 'Insertar', 'Extraer el mínimo', 'Consultar el mínimo'],
          rows: [
            ['Arreglo sin ordenar', 'O(1)', 'O(n)', 'O(n)'],
            ['Lista ordenada', 'O(n)', 'O(1)', 'O(1)'],
            ['Árbol AVL', 'O(log n)', 'O(log n)', 'O(log n)'],
            ['Heap binario', 'O(log n)', 'O(log n)', 'O(1)'],
          ],
        },
      },
      {
        title: 'Cómo leer la tabla',
        body: [
          'Son cotas de peor caso; con arreglos que crecen, las inserciones y extracciones baratas son amortizadas (1.4). La lista ordenada guarda el mínimo en `head`.',
          'El arreglo sin ordenar paga al extraer y la lista ordenada paga al insertar. El heap ordena solo lo justo y reparte el coste.',
          'Entre claves con igual prioridad, un heap no garantiza el orden de llegada.',
        ],
      },
      {
        title: 'Usos',
        body: [
          'Planificadores de tareas, simulación de eventos ordenados por tiempo, el algoritmo de Dijkstra (caminos más cortos en grafos) y la compresión de Huffman se apoyan en una cola de prioridad.',
          'El heap consigue los costes de un árbol AVL (5.6) para estas operaciones sin punteros ni rotaciones.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Extraer raíz` varias veces sobre el min-heap aleatorio: los valores salen en orden creciente.',
      'Intercala inserciones y extracciones: la raíz es siempre el mínimo de lo que queda.',
      'Observa que el arreglo no está ordenado: un heap solo garantiza quién es el primero.',
    ],
  },
  heapsort: {
    lead: 'Heapsort ordena un arreglo in situ en `O(n log n)`: construye un max-heap y extrae la raíz `n − 1` veces, dejando cada máximo al final.',
    recall:
      'Junta la construcción de Floyd (6.4) y la extracción (6.3). La posición que el heap libera al encoger es justo donde va la clave extraída.',
    sections: [
      {
        title: 'Algoritmo',
        body: [
          'En cada vuelta la raíz (el máximo del heap) se intercambia con el último elemento del heap. Ese hueco final pasa a la zona ordenada, el heap encoge en uno y la nueva raíz se hunde.',
        ],
        code: ['construir max-heap', 'para fin = n − 1 hasta 1:', '    intercambiar A[0], A[fin]', '    tamaño = fin', '    sift-down(0)'],
      },
      {
        title: 'Propiedades',
        body: [
          'Construir cuesta `O(n)` y después hay `n − 1` sift-down de `O(log n)`: `Θ(n log n)` en el peor caso. Con sift-down iterativo usa `O(1)` de memoria extra.',
          'Con claves distintas, ni el mejor caso baja de `Θ(n log n)`. Si todas son iguales, nada se hunde y el coste es `O(n)`.',
          'No es estable: con dos claves iguales `[5a, 5b]`, el primer intercambio deja `[5b, 5a]`. Con un min-heap el resultado queda en orden descendente.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Heapsort`: el heap preparado ya es un max-heap, así que se pasa directo a extraer. La zona ordenada aparece tramada y sale del árbol.',
      'Sigue la raíz: en cada vuelta se queda fija en la última posición libre.',
      'Al terminar, `Insertar` y `Extraer raíz` se bloquean: usa `Construir` con el campo vacío para volver a tener un heap.',
    ],
  },
};
