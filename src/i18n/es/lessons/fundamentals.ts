import type { LessonTheory } from '../lessons';

export const fundamentals: Record<string, LessonTheory> = {
  'que-es': {
    lead: 'Una estructura de datos es una forma de organizar datos en memoria para que ciertas operaciones sean baratas. Primero se fija qué operaciones se necesitan (el contrato); después, cómo se implementan.',
    sections: [
      {
        title: 'TAD: el contrato',
        body: [
          'Un tipo abstracto de datos (TAD) describe un conjunto de valores y las operaciones permitidas sobre ellos, sin decir cómo se guardan. Una pila, por ejemplo, promete `push`, `pop` y `peek` con disciplina LIFO: el último en entrar es el primero en salir.',
          'Quien usa el TAD solo depende del contrato: puede cambiar la implementación sin tocar su código.',
        ],
        code: ['TAD Pila', '  push(v)  añade v arriba', '  pop()    quita y devuelve el de arriba', '  peek()   devuelve el de arriba sin quitarlo', '  vacía()  ¿no hay elementos?'],
      },
      {
        title: 'Implementación: el coste',
        body: [
          'La implementación elige la representación en memoria (un arreglo, nodos enlazados, una tabla) y con ella el coste de cada operación. El mismo TAD puede tener implementaciones con costes distintos.',
          'No hace falta entender aún la tabla: la notación `O` se define en 1.2, y las pilas (3.1), las tablas hash (4.1) y los árboles binarios de búsqueda o BST (5.3) llegan más adelante.',
          'Un diccionario guarda valores y los busca por clave. «Esperado» es un promedio que supone que la función hash reparte bien las claves (4.1).',
        ],
        table: {
          head: ['TAD', 'Implementación', 'Operación clave', 'Coste'],
          rows: [
            ['Pila', 'lista enlazada', 'push / pop', 'O(1)'],
            ['Pila', 'arreglo dinámico', 'push', 'O(1) amortizado'],
            ['Diccionario', 'tabla hash', 'buscar', 'O(1) esperado'],
            ['Diccionario', 'BST equilibrado', 'buscar', 'O(log n)'],
          ],
        },
      },
      {
        title: 'Cómo elegir',
        body: [
          'Se parte de las operaciones más frecuentes y de sus requisitos (orden, búsqueda por clave, acceso por posición) y se elige la implementación que las abarata. Ninguna estructura es la mejor para todo: cada una cambia un coste por otro.',
        ],
      },
    ],
    tryIt: [],
  },
  'coste-asintotico': {
    lead: 'El coste asintótico describe cómo crece el trabajo de un algoritmo cuando crece la entrada, ignorando constantes y detalles de la máquina. Permite comparar estructuras sin medir tiempos.',
    recall: 'En 1.1, cada implementación de un TAD fijaba el coste de sus operaciones, como `O(1)` u `O(log n)`. Aquí se define qué afirma esa notación y sobre qué entradas se mide.',
    sections: [
      {
        title: 'O, Ω y Θ',
        body: [
          '`f(n) = O(g(n))` si, a partir de cierto `n₀`, `f(n) ≤ c·g(n)` para alguna constante `c > 0`: cota superior. `Ω` es la cota inferior y `Θ` la ajustada (ambas a la vez). Aquí `f(n)` es un coste: nunca negativo.',
          '`O` solo promete un techo: `3n = O(n²)` también es cierto. Cuando se conoce el orden exacto, `Θ` lo dice sin ambigüedad.',
          'Por eso `3n² + 5n + 7 = Θ(n²)`: el término dominante decide y las constantes desaparecen.',
        ],
        code: ['O(g):  f(n) ≤ c·g(n)    para n ≥ n₀', 'Ω(g):  f(n) ≥ c·g(n)    para n ≥ n₀', 'Θ(g):  O(g) y Ω(g) a la vez'],
      },
      {
        title: 'Órdenes habituales',
        table: {
          head: ['Orden', 'Nombre', 'Ejemplo'],
          rows: [
            ['O(1)', 'constante', 'leer A[i] en un arreglo (1.3)'],
            ['O(log n)', 'logarítmico', 'buscar en un BST equilibrado (5.6)'],
            ['O(n)', 'lineal', 'recorrer una lista (2.1)'],
            ['O(n log n)', 'lineal-logarítmico', 'ordenar con heapsort (6.6)'],
            ['O(n²)', 'cuadrático', 'comparar todos los pares'],
          ],
        },
      },
      {
        title: 'Mejor, peor y caso promedio',
        body: [
          'El coste puede depender de la entrada concreta, no solo de su tamaño `n`. Buscar un valor comparando los elementos uno a uno cuesta `1` comparación si está el primero (mejor caso) y `n` si está el último o no está (peor caso).',
          'Si el valor está y todas las posiciones son igual de probables, el promedio es `(1 + 2 + … + n) / n = (n + 1) / 2` comparaciones. Con otras entradas, el promedio cambia.',
          'El caso (mejor, peor, promedio) dice qué entradas se miden; `O`, `Ω` y `Θ` acotan el coste resultante. Son ejes distintos: `O` no significa peor caso.',
          'En esta búsqueda, el mejor caso es `Θ(1)` y el peor `Θ(n)`. Salvo que se diga otra cosa, una cota se refiere al peor caso.',
        ],
      },
      {
        title: 'Coste amortizado',
        body: [
          'Algunas operaciones son casi siempre baratas y de vez en cuando caras. El coste amortizado reparte el total de una secuencia de `n` operaciones entre las `n`: si suman `O(n)`, cada una cuesta `O(1)` amortizado aunque alguna cueste `O(n)`. Es el caso de `push` en un arreglo dinámico (1.4).',
          'La garantía vale para la secuencia entera, sin probabilidades: no es lo mismo que el caso promedio.',
        ],
      },
    ],
    tryIt: [],
  },
  'arreglos-estaticos': {
    lead: 'Un arreglo reserva un bloque contiguo de memoria para m elementos del mismo tamaño. Esa contigüidad da acceso directo por índice, pero obliga a desplazar elementos al insertar en medio.',
    recall: 'Las cotas `O(1)` y `O(n)` de 1.2 aparecen ahora sobre la primera representación concreta: leer por índice es constante e insertar, en el peor caso, lineal.',
    sections: [
      {
        title: 'Memoria contigua',
        body: [
          'Si el arreglo empieza en la dirección `base` y cada elemento ocupa `s` bytes, el elemento `i` está en `base + i·s`. Calcular esa dirección es una suma y un producto: leer o escribir `A[i]` cuesta `O(1)` sea cual sea `i`.',
          'La dirección es el número que identifica una posición de memoria (1.5). Se supone que acceder a cualquier dirección cuesta lo mismo.',
        ],
        code: ['dir(A[i]) = base + i · s', 'A = [12|7|25|3|18|_|_|_]   m = 8, n = 5'],
      },
      {
        title: 'Insertar y eliminar · O(n)',
        body: [
          'Para insertar en la posición `i` hay que abrir hueco: mover una casilla a la derecha los elementos `A[i … n−1]`, empezando por el último para no pisar nada: son `n − i` movimientos.',
          'Eliminar en `i` desplaza `A[i+1 … n−1]` a la izquierda: `n − i − 1` movimientos. El peor caso es `i = 0`, con `n` al insertar y `n − 1` al eliminar.',
          'Insertar al final (con capacidad libre) o eliminar el último no desplaza nada: `O(1)`.',
        ],
        code: ['// requiere n < m  y  0 ≤ i ≤ n', 'para j = n − 1 hasta i (bajando):', '    A[j + 1] = A[j]', 'A[i] = v', 'n = n + 1'],
      },
      {
        title: 'Capacidad fija',
        body: [
          'Un arreglo estático tiene capacidad `m` decidida al crearlo. Si `n = m`, no cabe nada más: hay que rechazar la inserción (desbordamiento) o pasar a un arreglo dinámico (1.4).',
        ],
      },
    ],
    tryIt: [],
  },
  'arreglos-dinamicos': {
    lead: 'Un arreglo dinámico parece no tener límite: cuando se llena, reserva otro el doble de grande y copia los elementos. Esa copia es cara, pero ocurre tan pocas veces que push sigue costando O(1) amortizado.',
    recall: 'El arreglo de 1.3 rechazaba la inserción cuando `n = m`. Aquí se reemplaza por uno mayor, y el coste amortizado de 1.2 explica por qué compensa.',
    sections: [
      {
        title: 'Crecimiento geométrico ×2',
        body: [
          'Se guardan `n` (elementos) y `m` (capacidad). Mientras `n < m`, `push` escribe en `A[n]`. Si `n = m`, se reserva un arreglo de `2m`, se copian los `n` elementos y se libera el antiguo. Se parte de `m ≥ 1`.',
        ],
        code: ['push(v):', '    si n = m:', '        B = nuevo arreglo de 2m', '        copiar A[0 … n−1] en B', '        A = B;  m = 2m', '    A[n] = v;  n = n + 1'],
      },
      {
        title: 'Por qué O(1) amortizado',
        body: [
          'Empezando con capacidad 1, las copias son `1 + 2 + 4 + …` hasta la mayor potencia de 2 menor que `n`: menos de `2n` en total.',
          'Sumando las `n` escrituras, `n` pushes cuestan menos de `3n`: `O(1)` amortizado cada uno.',
          'Crecer en una cantidad fija (`m + 10`) no funciona: las copias suman `Θ(n²)`. Sirve cualquier factor constante mayor que 1: lo decisivo es multiplicar.',
        ],
        table: {
          head: ['Push nº', 'Capacidad antes', 'Copias'],
          rows: [
            ['1', '1', '0'],
            ['2', '1', '1'],
            ['3', '2', '2'],
            ['5', '4', '4'],
            ['9', '8', '8'],
          ],
        },
      },
      {
        title: 'En el laboratorio',
        body: [
          'La pila sobre arreglo de PILA/LAB es un arreglo dinámico: `Apilar` es `push`. Empieza con capacidad 4 y llena, así que la primera inserción muestra el crecimiento completo.',
          'La pila (3.1) añade siempre por el final del arreglo. El laboratorio pone un tope de 16 casillas; el algoritmo no lo tiene.',
        ],
      },
    ],
    tryIt: [
      'El arreglo está lleno (4/4): ejecuta `Apilar` con el 30 y sigue con `→` los pasos de crecer a 8, copiar y escribir.',
      'Apila tres valores más: cada uno es una sola escritura, sin copias.',
      'Compara `copias` en `Análisis` entre la primera inserción y las siguientes.',
    ],
  },
  'memoria-punteros': {
    lead: 'Un puntero es una variable que guarda la dirección de otro dato. Con punteros, los elementos de una estructura pueden vivir dispersos en memoria y seguir conectados: es la base de listas, árboles y grafos.',
    recall: 'En 1.3, `base + i·s` calculaba dónde está cada elemento porque eran contiguos. Sin contigüidad no hay cálculo posible: hay que guardar la dirección.',
    sections: [
      {
        title: 'Direcciones y referencias',
        body: [
          'La memoria es una secuencia de casillas numeradas; ese número es la dirección. Un puntero `p` guarda una dirección y `*p` accede al dato que hay allí; si es un registro, `p.campo` lee un campo (en C, `p->campo`). En lenguajes como Java o Python, las variables de objeto son referencias: punteros sin aritmética.',
          'Todos los punteros de una máquina suelen ocupar lo mismo, apunten a lo que apunten: 8 bytes en 64 bits y 4 en 32 bits.',
        ],
        code: ['x = 42            // x vive en 0x1A0', 'p = &x            // p guarda 0x1A0', '*p = 7            // ahora x = 7'],
      },
      {
        title: 'NULL',
        body: [
          '`NULL` es un valor especial que no apunta a nada. Marca el final de una lista, la ausencia de hijo en un árbol o una estructura vacía. Desreferenciar `NULL` es un error: antes de seguir un puntero hay que comprobar que no lo sea.',
        ],
      },
      {
        title: 'Contigua frente a enlazada',
        body: [
          'Un arreglo encuentra el elemento `i` con aritmética de direcciones; una estructura enlazada tiene que seguir `i` punteros. A cambio, enlazar o desenlazar un nodo solo reasigna punteros, sin mover los demás datos.',
          'La caché trae la memoria en bloques: leer datos vecinos (localidad) suele ser mucho más rápido que saltar entre nodos dispersos.',
        ],
        table: {
          head: ['', 'Arreglo', 'Enlazada'],
          rows: [
            ['Acceso al i-ésimo', 'O(1)', 'O(i)'],
            ['Insertar tras un elemento ya localizado', 'O(n)', 'O(1)'],
            ['Memoria extra', 'capacidad libre', 'un puntero por nodo'],
            ['Localidad de caché', 'alta', 'baja'],
          ],
        },
      },
    ],
    tryIt: [],
  },
};
