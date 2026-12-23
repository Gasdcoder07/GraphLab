# DS/LAB — Temario

Currículo de estructuras de datos para un público **autodidacta**: no hay un orden obligatorio. Cada tema declara sus prerrequisitos y el sitio sugiere una ruta, pero cualquier tema se puede abrir directamente.

Cada tema es una **sección** del sitio con tres partes:

1. **Página del tema**: objetivos, prerrequisitos, índice de lecciones y acceso al laboratorio.
2. **Lecciones**: teoría breve (definición formal, notación, costes) + **lab guiado**, es decir, el laboratorio del tema precargado en un estado concreto (variante, semilla, operación y valor) con pasos sugeridos.
3. **Laboratorio libre**: el lab interactivo completo del tema.

Convenciones de cada lección:

- **Estado de lab**: `variante · semilla · operación(valor)` que la lección precarga. `—` significa que la lección es solo teoría.
- **Estado actual**: `existe` (el lab ya lo soporta), `parcial` (requiere ajustes menores) o `nuevo` (requiere desarrollo).

---

## 01 · Fundamentos

- **Ruta**: `#/fundamentos` · **Lab**: ninguno propio; 1.4 precarga la pila sobre arreglo de PILA/LAB
- **Prerrequisitos**: ninguno
- **Objetivos**: leer y comparar costes asintóticos; entender cómo un arreglo y un puntero ocupan memoria; distinguir TAD de implementación.

| # | Lección | Contenido | Estado de lab | Estado |
|---|---|---|---|---|
| 1.1 | Qué es una estructura de datos | TAD vs. implementación; operaciones y contratos | — | existe |
| 1.2 | Coste asintótico | `O`, `Ω`, `Θ`; mejor, peor y caso promedio; coste amortizado | — | existe |
| 1.3 | Arreglos estáticos | Memoria contigua, acceso `O(1)` por índice, inserción `O(n)` | — | existe |
| 1.4 | Arreglos dinámicos | Crecimiento geométrico ×2, coste amortizado de `push` | `stack-array · push(v)` (PILA/LAB) | existe |
| 1.5 | Memoria y punteros | Direcciones, referencias, `NULL`; base para listas y árboles | — | existe |

---

## 02 · Listas enlazadas

- **Ruta**: `#/listas` · **Lab**: LISTA/LAB (existe)
- **Prerrequisitos**: 1.5
- **Objetivos**: manipular punteros paso a paso; comparar variantes por coste de inserción, borrado y recorrido.

| # | Lección | Contenido | Estado de lab | Estado |
|---|---|---|---|---|
| 2.1 | Lista simple (SLL) | Nodo, `head`, recorrido, `NULL` final | `singly · Ejemplo` | existe |
| 2.2 | Insertar | Al inicio `O(1)`, al final con/sin `tail`, en posición | `singly · insert(tail)` | existe |
| 2.3 | Buscar y eliminar | Búsqueda lineal, borrado por valor y por posición | `singly · remove(valor)` | existe |
| 2.4 | Invertir | Tres punteros `prev`, `cur`, `next` | `singly · reverse` | existe |
| 2.5 | Lista doble (DLL) | Enlaces `prev`; borrado `O(1)` con referencia al nodo | `doubly · remove(posición)` | existe |
| 2.6 | Listas circulares | CSLL y CDLL; condición de cierre en vez de `NULL` | `circular · insert(head)` | existe |
| 2.7 | Lista vs. arreglo | Tabla comparativa de costes y localidad de memoria | — | nuevo |

---

## 03 · Pilas y colas

- **Ruta**: `#/pilas-colas` · **Lab**: PILA/LAB (nuevo, reutiliza `lib/lists/` y el renderer de listas)
- **Prerrequisitos**: 02 (y 1.3 para la versión sobre arreglo)
- **Objetivos**: entender LIFO y FIFO como TAD; implementarlos sobre lista y sobre arreglo; reconocer sus usos.

| # | Lección | Contenido | Estado de lab | Estado |
|---|---|---|---|---|
| 3.1 | Pila (LIFO) | `push`, `pop`, `peek`; implementación sobre SLL | `stack-list · push(v)` | nuevo |
| 3.2 | Pila sobre arreglo | Tope como índice; desbordamiento y crecimiento | `stack-array · push(v)` | nuevo |
| 3.3 | Cola (FIFO) | `enqueue`, `dequeue` con `head` y `tail` | `queue-list · enqueue(v)` | nuevo |
| 3.4 | Cola circular | Arreglo con `front`/`rear` módulo `m`; lleno vs. vacío | `queue-ring · enqueue(v)` | nuevo |
| 3.5 | Deque | Operaciones en ambos extremos sobre DLL | `deque · push-front(v)` | nuevo |
| 3.6 | Aplicaciones | Paréntesis balanceados, notación postfija, BFS (enlace a 7.4) | `stack-list · Ejemplo` | nuevo |

---

## 04 · Tablas hash

- **Ruta**: `#/hash` · **Lab**: HASH/LAB (existe)
- **Prerrequisitos**: 1.3, 02 (para encadenamiento)
- **Objetivos**: calcular `h(k)`; resolver colisiones; relacionar el factor de carga `α` con el coste esperado.

| # | Lección | Contenido | Estado de lab | Estado |
|---|---|---|---|---|
| 4.1 | Función hash | `k mod m`, por qué `m` primo, colisiones | `chaining · insert(13)` | existe |
| 4.2 | Encadenamiento | Listas por slot; coste `1 + α` | `chaining · search(27)` | existe |
| 4.3 | Sondeo lineal | `h(k) + i`, agrupamiento primario | `linear · insert(55)` | existe |
| 4.4 | Sondeo cuadrático | `h(k) + i²`, agrupamiento secundario | `quadratic · insert(55)` | existe |
| 4.5 | Doble hash | `h₁(k) + i·h₂(k)` | `double · insert(66)` | existe |
| 4.6 | Borrado y lápidas | Por qué no se vacía el slot en direccionamiento abierto | `linear · remove(33)` | existe |
| 4.7 | Factor de carga y redimensionado | `α`, sondeos esperados (Knuth), `resize` a `nextPrime(2m)` | `linear · Aleatoria · resize` | existe |

---

## 05 · Árboles

- **Ruta**: `#/arboles` · **Lab**: ÁRBOL/LAB (existe; el heap vive en HEAP/LAB, tema 06)
- **Prerrequisitos**: 02, 1.2
- **Objetivos**: recorrer árboles; mantener el orden de un BST; entender por qué y cómo se equilibra un árbol.

| # | Lección | Contenido | Estado de lab | Estado |
|---|---|---|---|---|
| 5.1 | Terminología | Raíz, hoja, altura, profundidad, árbol binario | `bst · Ejemplo` | existe |
| 5.2 | Recorridos | Inorden, preorden, postorden, por niveles | `bst · Ejemplo` (pestaña Recorridos) | existe |
| 5.3 | Árbol binario de búsqueda | Invariante de orden; buscar e insertar en `O(h)` | `bst · insert(45)` | existe |
| 5.4 | Eliminar en un BST | Tres casos: hoja, un hijo, dos hijos (sucesor) | `bst · remove(50)` | existe |
| 5.5 | Degeneración | Semilla ordenada → `h = n − 1` | `bst · Ordenada · search(35)` | existe |
| 5.6 | AVL | Factor de equilibrio; rotaciones simples y dobles | `avl · insert(60)` | existe |
| 5.7 | Rojo-negro | Cinco propiedades; recoloreo y rotaciones | `rb · insert(28)` | existe |
| 5.8 | B-tree | Orden `t`, división de nodos; uso en disco | `btree · insert(11)` | existe |
| 5.9 | Trie | Prefijos; coste `O(|w|)` | `trie · insert(sola)` | existe |

---

## 06 · Heaps y colas de prioridad

- **Ruta**: `#/heaps` · **Lab**: HEAP/LAB (existe)
- **Prerrequisitos**: 5.1, 1.3
- **Objetivos**: entender el heap como árbol completo almacenado en arreglo; usarlo como cola de prioridad; ordenar con heapsort.

| # | Lección | Contenido | Estado de lab | Estado |
|---|---|---|---|---|
| 6.1 | Árbol completo en arreglo | Hijos en `2i+1`, `2i+2`; padre en `⌊(i−1)/2⌋` | `min-heap · Ejemplo` | existe |
| 6.2 | Insertar (sift-up) | Inserción al final y subida | `min-heap · insert(k)` | existe |
| 6.3 | Extraer raíz (sift-down) | Último a la raíz y bajada | `max-heap · extract` | existe |
| 6.4 | Construir heap (heapify) | Construcción `O(n)` de abajo hacia arriba | `min-heap · build` | existe |
| 6.5 | Cola de prioridad | TAD sobre heap; comparación con lista ordenada | `min-heap · Aleatoria · extract` | existe |
| 6.6 | Heapsort | Extracciones sucesivas; `O(n log n)` in situ | `max-heap · sort` | existe |

---

## 07 · Grafos

- **Ruta**: `#/grafos` · **Lab**: GRAFO/LAB (existe)
- **Prerrequisitos**: 02, 03 (para BFS/DFS)
- **Objetivos**: representar grafos; analizar grados y estructura; recorrerlos.

| # | Lección | Contenido | Estado de lab | Estado |
|---|---|---|---|---|
| 7.1 | Definiciones | `G = (V, E)`, simple, multigrafo, dirigido | preset `simple` | existe |
| 7.2 | Representaciones | Matriz de adyacencia `A`, incidencia `M`, lista de adyacencia | preset `simple` (Representaciones) | existe |
| 7.3 | Grados | `deg(v)`, lema del apretón de manos, grados de entrada y salida | preset `digraph` (Grados) | existe |
| 7.4 | BFS | Cola, niveles, árbol de recorrido, paso a paso | preset `simple` · `bfs(v)` | existe |
| 7.5 | DFS | Pila o recursión, tiempos de descubrimiento | preset `simple` · `dfs(v)` | existe |
| 7.6 | Conexidad | Componentes conexas | preset `disconnected` | existe |
| 7.7 | Grafos especiales | `Kₙ`, bipartitos `Kₘ,ₙ`, complemento `Ḡ` | preset `complete` (`K₅`) | existe |
| 7.8 | Caminos de Euler | Circuito y camino; criterio por grados impares | preset `euler_circuit` | existe |

---

## Mapa de prerrequisitos

```
01 Fundamentos ──► 02 Listas ──► 03 Pilas y colas ──► 07 Grafos
      │                │
      ├──► 04 Hash ◄───┘
      │
      └──► 05 Árboles ──► 06 Heaps
```

Ruta sugerida (no obligatoria): 01 → 02 → 03 → 04 → 05 → 06 → 07.

## Huecos respecto al estado actual

- **Hecho** (ROADMAP Fases 0–6): los siete temas tienen página y teoría en ES y EN; todas las lecciones con laboratorio abren su vista de lección (los seis laboratorios la soportan). PILA/LAB (03), HEAP/LAB (06) con `heapify` y `heapsort`, BFS/DFS paso a paso y lista de adyacencia (07).
- **Sin huecos de contenido**. Candidatos futuros (fuera del alcance actual, ver ROADMAP «Decisiones abiertas»): progreso guardado y ejercicios autoevaluables.
