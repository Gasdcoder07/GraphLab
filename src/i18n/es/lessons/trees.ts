import type { LessonTheory } from '../lessons';

export const trees: Record<string, LessonTheory> = {
  terminologia: {
    lead: 'Un árbol es una estructura jerárquica: está vacío, o tiene un nodo raíz del que cuelgan subárboles que no comparten nodos. Sirve para organizar datos cuando importan el orden o la jerarquía.',
    recall:
      'Como en la lista simple (2.1), cada elemento es un nodo unido a otros por punteros. La diferencia: un nodo puede apuntar a varios hijos, así que la estructura se ramifica.',
    sections: [
      {
        title: 'Vocabulario',
        table: {
          head: ['Término', 'Significado'],
          rows: [
            ['raíz', 'el único nodo sin padre'],
            ['hoja', 'nodo sin hijos'],
            ['padre / hijo', 'nodos unidos por una arista; el padre, más arriba'],
            ['profundidad', 'aristas desde la raíz hasta el nodo'],
            ['altura h', 'aristas del camino más largo de la raíz a una hoja'],
            ['subárbol', 'un nodo con todos sus descendientes'],
          ],
        },
      },
      {
        title: 'Árbol binario',
        body: [
          'Cada nodo tiene como mucho dos hijos, izquierdo y derecho, y no son intercambiables.',
          'El nivel `d` admite como mucho `2^d` nodos. Sumando los niveles 0 a `h` salen `2^(h+1) − 1`; dicho al revés, con `n ≥ 1` nodos la altura es al menos `⌊log₂ n⌋`.',
        ],
        code: ['nodo { clave, izq, der }', 'n ≤ 2^(h+1) − 1   ⇔   h ≥ ⌊log₂ n⌋'],
      },
      {
        title: 'Por qué importa la altura',
        body: [
          'En los árboles de búsqueda, las operaciones bajan desde la raíz por un camino, así que su coste depende de `h`. Gran parte del tema trata de mantener `h` en `O(log n)`.',
          'Un árbol con un solo nodo tiene altura 0. Para el árbol vacío se usa por convenio `h = −1`.',
        ],
      },
    ],
    tryIt: [
      'Pasa el cursor por los nodos: la barra de estado muestra la clave y la altura de cada uno.',
      'Activa `Altura` y `Nulos`. El laboratorio rotula cada nodo con su altura en aristas: una hoja es `h0` y la raíz, `h2`.',
      'Mira `Análisis`: 7 claves, 4 hojas y `h = 2 = ⌊log₂ 7⌋`: el árbol es perfecto, con todos sus niveles llenos.',
    ],
  },
  recorridos: {
    lead: 'Recorrer un árbol es visitar cada nodo exactamente una vez. En profundidad hay tres órdenes clásicos, según cuándo se visita el nodo respecto de sus hijos; en anchura, se visita por niveles.',
    recall:
      'En una lista solo hay un siguiente; aquí hay dos ramas (5.1) y hace falta recordar la que queda pendiente. Se usa una pila (3.1) o una cola (3.3).',
    sections: [
      {
        title: 'En profundidad',
        body: [
          'Los tres son recursivos: se aplican a sí mismos a cada subárbol y en un subárbol vacío no hacen nada.',
          'Cuestan `O(n)`, una visita por nodo. La pila de llamadas, que guarda lo pendiente, ocupa `O(h)`.',
        ],
        code: [
          'inorden:    izq → visitar → der',
          'preorden:   visitar → izq → der',
          'postorden:  izq → der → visitar',
        ],
      },
      {
        title: 'Qué da cada uno',
        table: {
          head: ['Recorrido', 'Árbol de ejemplo', 'Uso'],
          rows: [
            ['inorden', '20 30 40 50 60 70 80', 'claves ordenadas en un BST'],
            ['preorden', '50 30 20 40 70 60 80', 'copiar o serializar el árbol'],
            ['postorden', '20 40 30 60 80 70 50', 'liberar nodos, evaluar expresiones'],
            ['por niveles', '50 30 70 20 40 60 80', 'ver el árbol capa a capa'],
          ],
        },
      },
      {
        title: 'Por niveles',
        body: [
          'Usa una cola: se encola la raíz y, mientras queden nodos, se desencola uno, se visita y se encolan sus hijos. Cuesta `O(n)` y la cola puede llegar a guardar un nivel entero.',
          'El mismo esquema reaparecerá en grafos con el nombre de BFS (7.4).',
        ],
      },
    ],
    tryIt: [
      'Abre `Representaciones`: la pestaña `Recorridos` ya está seleccionada y muestra los cuatro órdenes.',
      'Comprueba que el inorden sale ordenado: ocurre porque este árbol es un BST (5.3).',
      'Inserta 45 y mira en qué posición aparece en cada recorrido.',
    ],
  },
  bst: {
    lead: 'Un árbol binario de búsqueda (BST) guarda el orden de las claves en la forma del árbol: buscar consiste en decidir, en cada nodo, si seguir por la izquierda o por la derecha.',
    recall:
      'Buscar en una lista (2.3) recorre los nodos uno a uno. Aquí el árbol binario (5.1) ordena las claves para descartar un subárbol entero en cada comparación.',
    sections: [
      {
        title: 'Invariante',
        body: [
          'Es una condición que todo BST cumple siempre. Vale para subárboles enteros, no solo para los hijos directos. Aquí las claves no se repiten.',
          'En consecuencia, el recorrido inorden (5.2) da las claves en orden creciente.',
        ],
        code: ['∀x: claves(izq(x)) < clave(x)', '    clave(x) < claves(der(x))'],
      },
      {
        title: 'Buscar e insertar',
        body: [
          'Buscar baja desde la raíz comparando: si la clave es menor, a la izquierda; si es mayor, a la derecha; si coincide, encontrada; si se llega a un hueco, no está.',
          'Insertar hace la misma búsqueda y enlaza la clave nueva como hoja en el hueco donde terminó. Si la clave ya existe, no cambia nada.',
          'Ambas recorren un solo camino, con trabajo constante en cada nodo: cuestan `O(h)`.',
        ],
        code: [
          'buscar(x, k):',
          '  si x = NULL o k = clave(x): devolver x',
          '  si k < clave(x):',
          '    devolver buscar(izq(x), k)',
          '  devolver buscar(der(x), k)',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la clave 45: compara con 50, 30 y 40 y queda como hijo derecho de 40.',
      'Haz clic en un nodo para cargar su clave y ejecuta `Buscar`; cuenta las comparaciones en `Análisis`.',
      'Busca una clave que no esté, como 65: la búsqueda termina en un hueco tras tres comparaciones.',
    ],
  },
  'eliminar-bst': {
    lead: 'Eliminar debe sacar la clave sin romper el invariante de orden. Hay tres casos, según cuántos hijos tenga el nodo.',
    recall:
      'Con un solo hijo se puentea el nodo, como al eliminar en una lista (2.3). Con dos hijos hace falta elegir qué clave ocupa el hueco sin romper el orden del BST (5.3).',
    sections: [
      {
        title: 'Tres casos',
        table: {
          head: ['Caso', 'Qué se hace'],
          rows: [
            ['hoja', 'se quita el nodo'],
            ['un hijo', 'el hijo ocupa su lugar'],
            ['dos hijos', 'se copia el sucesor en el nodo y se elimina el sucesor'],
          ],
        },
      },
      {
        title: 'El sucesor',
        body: [
          'El sucesor inorden es la clave que sigue a `x` en orden. Si `x` tiene hijo derecho, es la mínima de ese subárbol: un paso a la derecha y después todo a la izquierda.',
          'Por ser la siguiente, puede ocupar el lugar del nodo sin romper el invariante. Y como no tiene hijo izquierdo, eliminarlo cae en uno de los dos casos fáciles.',
          'El laboratorio usa el sucesor; usar el predecesor (la máxima de la izquierda) también sería válido.',
        ],
        code: ['sucesor(x):   // x con hijo derecho', '  y = der(x)', '  mientras izq(y) ≠ NULL: y = izq(y)', '  devolver y'],
      },
      {
        title: 'Coste',
        body: ['Buscar el nodo y después su sucesor recorre un único camino hacia abajo: `O(h)`.'],
      },
    ],
    tryIt: [
      'Ejecuta `Eliminar` con la clave 50: la raíz tiene dos hijos, así que la reemplaza su sucesor, 60.',
      'Elimina una hoja, como 20: desaparece sin más cambios.',
      'Elimina ahora 70: al haber subido el 60, solo le queda el hijo 80, que ocupa su lugar.',
    ],
  },
  degeneracion: {
    lead: 'Un BST no controla su forma: la decide el orden de inserción. Si las claves llegan ordenadas, cada una va a la derecha de la anterior y el árbol degenera en una lista.',
    recall:
      'Buscar e insertar en un BST cuestan `O(h)` (5.3). Aquí se ve cuánto puede valer `h`: desde `log₂ n` hasta `n − 1`, como en una lista (2.1).',
    sections: [
      {
        title: 'El peor caso',
        body: [
          'Insertar 5, 10, 15… en ese orden crea una cadena: cada nodo tiene solo hijo derecho y la altura es `h = n − 1`. Buscar e insertar siguen costando `O(h)`, que ahora es `O(n)`.',
          'Con inserciones en orden aleatorio (todas las permutaciones igual de probables) la altura esperada crece como `2,99 · log₂ n` cuando `n` es grande. Es un promedio, no una garantía.',
        ],
        code: ['ordenadas: h = n − 1          → O(n)', 'al azar:   h ≈ 2,99 · log₂ n  (esperada)', 'mínima:    h = ⌊log₂ n⌋'],
      },
      {
        title: 'La solución',
        body: [
          'Los árboles autoequilibrados (AVL, rojo-negro, B-tree) reorganizan la estructura al insertar o borrar para garantizar `h = O(log n)` sea cual sea el orden de llegada.',
        ],
      },
    ],
    tryIt: [
      'Mira la forma del árbol: 7 claves ordenadas, cada una hija derecha de la anterior. La cadena tiene 6 aristas: `h = 6`.',
      'Ejecuta `Buscar` con la clave 35: necesita 7 comparaciones, una por nodo.',
      'En `Análisis`, mira `Cota de altura`: el extremo inferior, 2, es la altura que bastaría para 7 claves.',
    ],
  },
  avl: {
    lead: 'Un AVL es un BST que se reequilibra tras cada cambio: en todo nodo, las alturas de los dos subárboles difieren como mucho en 1. Eso garantiza `h = O(log n)`.',
    recall:
      'Un BST puede degenerar en una cadena de coste `O(n)` (5.5). El AVL mantiene las operaciones de 5.3 y 5.4 y añade una reparación al volver hacia la raíz.',
    sections: [
      {
        title: 'Factor de equilibrio',
        body: [
          'El factor de equilibrio `bf` resta las alturas (5.1) de los dos subárboles; uno vacío vale −1. Algunos textos restan al revés (derecha menos izquierda).',
          'Tras insertar o eliminar se recalculan las alturas subiendo desde el punto del cambio. Un nodo con `|bf| = 2` se repara con rotaciones.',
        ],
        code: ['h(vacío) = −1', 'bf(x) = h(izq(x)) − h(der(x))', 'AVL:  bf(x) ∈ {−1, 0, +1}'],
      },
      {
        title: 'Por qué h es logarítmica',
        body: [
          'El AVL de altura `h` con menos nodos tiene un subárbol de altura `h − 1` y otro de `h − 2`. Esos mínimos crecen como la sucesión de Fibonacci, es decir, exponencialmente con `h`.',
        ],
        code: ['N(h) = 1 + N(h−1) + N(h−2)', 'h < 1,44 · log₂(n + 2)'],
      },
      {
        title: 'Rotaciones',
        body: [
          'Una rotación sube un hijo y baja a su padre sin alterar el inorden.',
        ],
        table: {
          head: ['Caso', 'Desequilibrio', 'Arreglo'],
          rows: [
            ['LL', 'izquierda del hijo izquierdo', 'rotación simple a la derecha'],
            ['RR', 'derecha del hijo derecho', 'rotación simple a la izquierda'],
            ['LR', 'derecha del hijo izquierdo', 'izquierda en el hijo y derecha en el nodo'],
            ['RL', 'izquierda del hijo derecho', 'derecha en el hijo e izquierda en el nodo'],
          ],
        },
      },
      {
        title: 'Coste',
        body: [
          'Una rotación cambia un número fijo de enlaces: `O(1)`.',
          'Una inserción necesita como mucho una reparación (simple o doble), porque el subárbol recupera su altura anterior. Un borrado puede necesitar una por nivel. Todo queda en `O(log n)`.',
          'Al borrar, el hijo alto puede tener `bf = 0`: basta una rotación simple.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la clave 60: entra bajo 50, el nodo 40 queda con `bf = −2` y una rotación a la izquierda lo arregla (caso RR).',
      'Activa `Altura` (una hoja es `h0`) y sigue el `bf` de cada nodo durante los pasos.',
      'Inserta 55 y después 57: el segundo desequilibrio es en zigzag (caso LR) y necesita dos rotaciones.',
    ],
  },
  'rojo-negro': {
    lead: 'Un árbol rojo-negro es un BST que colorea cada nodo de rojo o negro y mantiene cinco reglas. Su equilibrio es menos estricto que el del AVL, pero garantiza `h ≤ 2 · log₂(n + 1)`.',
    recall:
      'El AVL (5.6) equilibra midiendo alturas. El rojo-negro usa las mismas rotaciones, pero guarda un color por nodo y muchas veces repara solo recoloreando.',
    sections: [
      {
        title: 'Cinco propiedades',
        body: [
          'Los huecos vacíos se tratan como hojas negras llamadas NIL. La altura negra de un nodo es la cantidad de nodos negros en un camino hasta un NIL, sin contar el propio nodo.',
        ],
        code: [
          '1. Cada nodo es rojo o negro.',
          '2. La raíz es negra.',
          '3. Las hojas NIL son negras.',
          '4. Un nodo rojo no tiene hijos rojos.',
          '5. De un nodo a cualquiera de sus NIL',
          '   hay los mismos nodos negros.',
        ],
      },
      {
        title: 'Por qué acota la altura',
        body: [
          'Las reglas 4 y 5 impiden que un camino a un NIL sea más del doble de largo que otro: el más corto puede ser todo negro y el más largo alterna rojo y negro.',
          'Con altura negra `b` hay al menos `2^b − 1` claves y `h ≤ 2b`, de donde sale `h ≤ 2 · log₂(n + 1)`. Aquí `h` cuenta aristas hasta un NIL.',
        ],
      },
      {
        title: 'Insertar',
        body: [
          'La clave nueva entra como hoja roja, que no altera la altura negra. Si su padre es negro, no hay nada que hacer.',
          'Si el padre es rojo, se mira al tío (el hermano del padre). Tío rojo: padre y tío pasan a negro y el abuelo a rojo, y la revisión sube dos niveles.',
          'Tío negro: se rota (una vez en línea recta, dos en zigzag), se recolorea y se termina. Si la raíz queda roja, se pinta de negro.',
        ],
      },
      {
        title: 'Coste',
        body: [
          'Una inserción hace como mucho dos rotaciones y `O(log n)` recoloreos; un borrado, como mucho tres rotaciones, menos que un AVL en el peor caso.',
          'Algunos diccionarios ordenados de bibliotecas estándar se basan en él, como `TreeMap` de Java.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la clave 28: su padre 25 es rojo y el tío es un NIL negro en zigzag, así que hacen falta dos rotaciones.',
      'Inserta 26: ahora el tío es rojo y basta con recolorear.',
      'Activa `Nulos` para ver las hojas NIL negras y cuenta la altura negra de dos caminos distintos.',
    ],
  },
  'b-tree': {
    lead: 'Un B-tree es un árbol de búsqueda multivía: cada nodo guarda varias claves ordenadas y, si es interno, tiene un hijo más que claves. Todas las hojas están a la misma profundidad.',
    recall:
      'Generaliza el BST (5.3): en lugar de una clave y dos ramas, cada nodo separa varios rangos. Se equilibra dividiendo nodos, no rotando como el AVL (5.6).',
    sections: [
      {
        title: 'Grado mínimo t',
        body: [
          'El grado mínimo `t ≥ 2` fija cuántas claves caben en un nodo. Con `t = 2` son de 1 a 3 (el árbol 2-3-4).',
          'Otros textos definen el «orden» como el máximo de hijos por nodo, que aquí es `2t`.',
        ],
        code: ['raíz:       1 ≤ #claves ≤ 2t − 1', 'no raíz:  t−1 ≤ #claves ≤ 2t − 1', 'interno:    #hijos = #claves + 1', 'h ≤ log_t((n + 1) / 2)'],
      },
      {
        title: 'Insertar dividiendo',
        body: [
          'Se baja hasta una hoja y se inserta en orden. Para no tener que volver atrás, al descender se divide cualquier nodo lleno (`2t − 1` claves): su clave central sube al padre y el resto se reparte en dos nodos.',
          'Si se divide la raíz, el árbol crece por arriba; es la única forma de que aumente su altura.',
        ],
      },
      {
        title: 'Eliminar',
        body: [
          'Borrar hace lo contrario: un nodo que se quedaría corto toma una clave prestada a través del padre o se fusiona con un hermano. Sigue costando un recorrido de la altura.',
        ],
      },
      {
        title: 'Por qué en disco',
        body: [
          'Leer un bloque de disco cuesta mucho más que comparar las claves que contiene. Con `t` grande (cientos de claves por nodo) la altura es muy pequeña y una búsqueda lee muy pocos bloques.',
          'Por eso las bases de datos y los sistemas de ficheros usan B-trees y sus variantes.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la clave 11: la hoja [9 10] tiene sitio y queda [9 10 11], llena.',
      'Inserta 12: al bajar encuentra la hoja llena, la divide y 10 sube al padre.',
      'Mira las divisiones de cada operación en `Análisis`: la altura solo crece cuando se divide la raíz.',
    ],
  },
  trie: {
    lead: 'Un trie guarda palabras letra a letra: cada arista lleva un carácter y el camino desde la raíz deletrea un prefijo. Las palabras con un prefijo común comparten nodos.',
    recall:
      'Una tabla hash (4.1) usa la palabra entera para calcular una casilla. El trie es un árbol (5.1) que la consume letra a letra, y por eso responde preguntas sobre prefijos.',
    sections: [
      {
        title: 'Estructura',
        body: [
          'Un nodo terminal indica que el prefijo de su camino es una palabra completa: `sol` es terminal aunque `solo` continúe por debajo.',
        ],
        code: ['nodo { hijos: carácter → nodo, terminal }', 'raíz = ε (cadena vacía)', 'palabra(v) = letras de la raíz a v,', '             si v es terminal'],
      },
      {
        title: 'Coste O(|w|)',
        body: [
          'Buscar o insertar una palabra `w` recorre como mucho `|w|` aristas, sin importar cuántas palabras haya guardadas. Es `O(|w|)` si elegir el hijo cuesta `O(1)`.',
          'Con un arreglo por nodo, de tamaño igual al alfabeto `R`, elegir es directo, pero cada nodo gasta `R` enlaces y crearlo cuesta `O(R)`.',
          'Un mapa guarda solo los hijos usados: ahorra memoria y cada paso cuesta lo que cueste buscar en el mapa. El laboratorio hace esto y admite de `a` a `z`, hasta 12 letras.',
          'Los tries permiten además consultas por prefijo: todas las palabras que empiezan por `so` cuelgan del nodo `so`.',
        ],
      },
    ],
    tryIt: [
      'Ejecuta `Insertar` con la palabra `sola`: reutiliza `s`, `o` y `l` y solo crea el nodo de la `a`.',
      'Busca `so`: el camino existe, pero el nodo no es terminal, así que no es una palabra guardada.',
      'Elimina `solo` y mira cómo se poda la rama que solo usaba esa palabra.',
    ],
  },
};
