import type { LessonTheory } from '../../es/lessons';

export const graphs: Record<string, LessonTheory> = {
  definiciones: {
    lead: 'A graph `G = (V, E)` is a set of vertices `V` and a set of edges `E` connecting them. It models any pairwise relation: networks, maps, dependencies.',
    recall: 'With lists (2.1) and trees (5.1) you already joined nodes with links, under strict rules about who points to whom. A graph drops those rules: any vertex can be joined to any other.',
    sections: [
      {
        title: 'Simple graph',
        body: [
          'Each edge is an unordered pair `{u, v}` of distinct vertices, and there is at most one edge between two vertices. With `n` vertices there are at most `n(n − 1)/2` edges.',
          '`|V|` is the number of vertices and `|E|` the number of edges.',
        ],
        code: [
          'G = (V, E)',
          'V = {v1, v2, v3, v4, v5}',
          'E = {{v1,v2}, {v2,v3}, {v3,v4}, {v4,v1},',
          '     {v1,v5}, {v2,v5}, {v3,v5}}',
          '|V| = 5,  |E| = 7',
        ],
      },
      {
        title: 'Multigraph and digraph',
        body: [
          'Names vary between books: some keep “multigraph” for parallel edges and call a graph that also allows loops a pseudograph. The lab uses multigraph for both cases.',
        ],
        table: {
          head: ['Type', 'Edges', 'Allows'],
          rows: [
            ['simple', 'pairs {u, v}, u ≠ v', 'one edge per pair'],
            ['multigraph', 'multiset of pairs', 'parallel edges and loops {v, v}'],
            ['digraph', 'ordered pairs (u, v)', 'direction: (u, v) ≠ (v, u)'],
          ],
        },
      },
      {
        title: 'Vocabulary',
        body: [
          'Two vertices are adjacent if an edge joins them; that edge is incident to both.',
          'A path is a sequence of vertices in which each consecutive pair is joined by an edge. It is simple if it repeats no vertex; in a digraph it follows the direction of the arcs.',
          'A cycle is a path that returns to its start without repeating edges. It is simple if the only repeated vertex is the start and end one.',
        ],
      },
    ],
    tryIt: [
      'Count the vertices and edges on the canvas and compare them with `Analysis`: `|V| = 5` and `|E| = 7`.',
      'Pick the `Edge` tool and click the same vertex twice: a loop appears and `Simple graph` changes to `No · multigraph`.',
      'Turn on `Directed` in the header: the same edges become ordered pairs with arrows.',
    ],
  },
  representaciones: {
    lead: 'To work with a graph, a program has to store it in memory. The three classic representations are the adjacency matrix, the incidence matrix and the adjacency list.',
    recall: 'A matrix is an array with two indices (1.3), and an adjacency list is an array of linked lists (2.1). What is new is choosing by how many edges there are and what will be asked.',
    sections: [
      {
        title: 'Adjacency matrix A',
        body: [
          'A `|V| × |V|` matrix where `A[i][j]` is the number of edges from `vᵢ` to `vⱼ`. For an undirected graph it is symmetric; in the lab, a loop counts 1 on the diagonal.',
          'It answers “are u and v joined?” in `O(1)`, since reading one cell is enough. It takes `O(|V|²)` even with few edges, because it reserves room for every pair.',
        ],
      },
      {
        title: 'Incidence matrix M',
        body: [
          'A `|V| × |E|` matrix with one column per edge: `1` in the rows of its two endpoints, or `2` for a loop. Each column sums to 2.',
          'In a digraph it puts `−1` at the source and `+1` at the target, and the column sums to 0; some books use the opposite signs. A directed loop stays at 0: M cannot record it.',
          'To find the neighbours of `v` you have to scan its whole row and, in each nonzero column, look for the other endpoint.',
        ],
      },
      {
        title: 'Adjacency list',
        body: [
          'An array with one list per vertex: its neighbours (in a digraph, its successors). There is one entry per arc and two per undirected edge, so it takes `O(|V| + |E|)`.',
          'It walks the neighbours of `v` in `O(deg(v))`, which is what BFS and DFS need. It suits sparse graphs, with `|E|` far below `|V|²`; the matrix suits dense graphs.',
        ],
        table: {
          head: ['Representation', 'Space', 'u ~ v?', 'Neighbours of v'],
          rows: [
            ['adjacency A', 'O(|V|²)', 'O(1)', 'O(|V|)'],
            ['incidence M', 'O(|V| · |E|)', 'O(|E|)', 'O(|E| + |V| · deg(v))'],
            ['list', 'O(|V| + |E|)', 'O(deg(u))', 'O(deg(v))'],
          ],
        },
      },
    ],
    tryIt: [
      'Open `Representations` in the toolbar: the `A · Adjacency` tab shows this graph’s symmetric matrix.',
      'Click a 0 cell off the diagonal to add an edge and switch to `M · Incidence`: it has a new column.',
      'Switch to `L · List`: each undirected edge shows up twice, once in each endpoint’s list.',
    ],
  },
  grados: {
    lead: 'The degree of a vertex counts the edges incident to it. Adding up the degrees of all vertices yields one of the most useful identities in graph theory.',
    recall: 'In the adjacency list (7.2), the length of `v`’s list counts its neighbours. Degree gives that count a name and adds it up over the whole graph.',
    sections: [
      {
        title: 'Handshake lemma',
        body: [
          'Each edge adds 1 to the degree of each of its two endpoints, so adding up the degrees counts it exactly twice.',
          'A loop adds 2 to its only vertex, even though the lab’s list shows it just once.',
          'Since the sum is even, so is the number of odd-degree vertices: an odd number of odd values would give an odd sum.',
        ],
        code: [
          'Σ deg(v) = 2|E|',
        ],
      },
      {
        title: 'Degrees in a digraph',
        body: [
          'The in-degree `deg⁻` counts the arcs coming in; the out-degree `deg⁺`, those going out. Each arc counts once in each sum, and a loop once in each degree of its vertex.',
          'A vertex with `deg⁻ = 0` is a source; one with `deg⁺ = 0`, a sink.',
        ],
        code: [
          'deg⁻(v) = arcs entering v',
          'deg⁺(v) = arcs leaving v',
          'Σ deg⁻(v) = Σ deg⁺(v) = |E|',
        ],
      },
    ],
    tryIt: [
      'With `Degrees` on, each vertex shows `−in +out`: v1 has `−1 +2`.',
      'Add up the in- and out-degrees: both come to 7, the number of arcs.',
      'Turn off `Directed`: each vertex now shows `deg`, the sum is 14 = 2 · 7 and `Analysis` confirms the lemma.',
    ],
  },
  bfs: {
    lead: 'Breadth-first search (BFS) explores the graph in layers: first the source, then its neighbours, then theirs. It computes the distance in edges from the source to every reachable vertex.',
    recall: 'It is the level-order traversal of a tree (5.2), with a queue (3.3). In a graph there may be several paths to the same vertex, so discovered ones must be marked.',
    sections: [
      {
        title: 'Algorithm',
        body: [
          'The queue only ever mixes vertices at distance `k` and `k + 1`, in that order. So every vertex at distance `k` leaves before any vertex at distance `k + 1`.',
        ],
        code: [
          'for each v: d(v) = ∞',
          'd(s) = 0; queue = [s]',
          'while the queue is not empty:',
          '    u = dequeue()',
          '    for each neighbour v of u:',
          '        if d(v) = ∞:',
          '            d(v) = d(u) + 1; parent(v) = u',
          '            enqueue(v)',
        ],
      },
      {
        title: 'BFS tree and distances',
        body: [
          'The edges through which each vertex is discovered form the BFS tree. Its path from `s` to `v` is a shortest path in number of edges, and `d(v)` is its length.',
          'This only holds without weights. If each edge has its own cost, the path with fewest edges may not be the cheapest and another algorithm is needed, such as Dijkstra’s.',
          'A vertex not reachable from `s` keeps `d = ∞`.',
        ],
      },
      {
        title: 'Cost',
        body: [
          'With an adjacency list, each vertex enters the queue at most once and its list is walked once. Each edge is looked at twice at most: `O(|V| + |E|)`.',
          'With an adjacency matrix, finding the neighbours of each vertex means reading its whole row: `O(|V|²)`.',
        ],
      },
    ],
    tryIt: [
      'Press `Traverse from` with source v1 and step with `→`: vertices leave from the front of the queue and new ones join at the rear.',
      'The visit order is v1, v2, v4, v5, v3: v3 is the only vertex at distance 2.',
      'At the end, the thick edges form the BFS tree and each vertex shows its `d`.',
    ],
  },
  dfs: {
    lead: 'Depth-first search (DFS) moves to a new vertex whenever it can and only backtracks when the neighbours run out. It records when each vertex is discovered and when it finishes.',
    recall: 'Like BFS (7.4), it marks what has been discovered. What changes is that it advances with a stack (3.1), just like the preorder of a tree (5.2).',
    sections: [
      {
        title: 'Algorithm',
        body: [
          'Here `d` is the discovery time, not the BFS distance; `f` is the time the vertex finishes.',
          'The recursive version uses the call stack. The lab keeps an explicit stack and remembers which neighbour each vertex is at.',
          'Pushing all neighbours at once does not reproduce the same traversal or the same times.',
        ],
        code: [
          'time = 0          // only once',
          'dfs(u):',
          '    time += 1; d(u) = time',
          '    for each neighbour v of u:',
          '        if v is undiscovered:',
          '            parent(v) = u; dfs(v)',
          '    time += 1; f(u) = time',
        ],
      },
      {
        title: 'Times and parentheses',
        body: [
          'The intervals `[d(v), f(v)]` of two vertices are either nested or disjoint (parenthesis theorem), because the stack pops first what was pushed last.',
          '`v` descends from `u` in the DFS tree if and only if its interval lies inside `u`’s.',
        ],
      },
      {
        title: 'Edge classes',
        body: [
          'The state of the neighbour when an edge is examined tells its class. Undirected graphs only have tree and back edges.',
          'There is a cycle if and only if a back edge appears, not counting the one used to arrive. The lab only marks tree edges.',
        ],
        table: {
          head: ['Class', 'Goes to'],
          rows: [
            ['tree', 'a new vertex'],
            ['back', 'an ancestor still on the stack'],
            ['forward', 'an already finished descendant'],
            ['cross', 'a finished vertex that does not descend from it'],
          ],
        },
      },
      {
        title: 'Cost and uses',
        body: [
          'It costs `O(|V| + |E|)` with a list and `O(|V|²)` with a matrix, for the same reason as BFS.',
          'It is used to detect cycles, to topologically sort a digraph without cycles (every arc points forward) and to find strongly connected components (7.6).',
          'It also finds bridges and articulation points: edges and vertices whose removal disconnects the graph.',
        ],
      },
    ],
    tryIt: [
      'Press `Traverse from` with source v1: the search goes down v1 → v2 → v3 → v4 before backtracking.',
      'At the end, the vertices show `d/f`: v4 is `4/5`, and v1, the first to start, is the last to finish, with `1/10`.',
      'Check the parenthesis theorem: `[4, 5]` (v4) and `[6, 7]` (v5) are disjoint and both fit inside `[3, 8]` (v3).',
    ],
  },
  conexidad: {
    lead: 'An undirected graph is connected if there is a path between every pair of vertices. If it is not, it splits into connected components: its maximal connected pieces.',
    recall: 'BFS and DFS (7.4, 7.5) stop when nothing reachable from the source is left. In an undirected graph, that set is exactly one component.',
    sections: [
      {
        title: 'Components',
        body: [
          'The relation “there is a path between u and v” is an equivalence: each vertex reaches itself, paths can be reversed and they can be chained.',
          'Its classes are the connected components. An isolated vertex forms one on its own.',
        ],
      },
      {
        title: 'Counting them',
        body: [
          'A traversal from `v` visits exactly `v`’s component. Repeating it from each vertex not yet visited counts the components in `O(|V| + |E|)` overall.',
        ],
        code: [
          'components = 0',
          'for each unvisited v:',
          '    components += 1',
          '    BFS or DFS from v',
        ],
      },
      {
        title: 'In a digraph',
        body: [
          'Direction splits the idea in two. A directed cycle is strongly connected; the chain `v1 → v2 → v3` is only weakly connected.',
          'In a digraph the lab counts weak components. A traversal that follows the arrows may not reach the whole weak component.',
        ],
        table: {
          head: ['Connectivity', 'Requires'],
          rows: [
            ['weak', 'being connected when directions are ignored'],
            ['strong', 'a path from u to v and from v to u, for every pair'],
          ],
        },
      },
      {
        title: 'Edge bound',
        body: [
          'Each edge merges at most two components into one. Going from `n` components to one takes at least `n − 1` edges.',
          'A connected graph with exactly `n − 1` is a tree: connected and without cycles (the one in 5.1 is a rooted tree). With `k` components there are at least `n − k` edges.',
        ],
      },
    ],
    tryIt: [
      'Look at `Connectivity` in `Analysis`: `Disconnected · 3 comp.`, namely a triangle, an edge and an isolated vertex.',
      'Run a BFS from v1: it covers the triangle and leaves 3 vertices unreached.',
      'With the `Edge` tool, join the triangle to v4 and then v5 to v6: the graph becomes connected.',
    ],
  },
  'grafos-especiales': {
    lead: 'Some graph families show up so often that they have their own names. Knowing their properties lets you recognize them and reason about them without traversing them.',
    recall: 'The maximum `n(n − 1)/2` of a simple graph (7.1) is reached by the complete graph. BFS layers (7.4) also serve to decide whether a graph is bipartite.',
    sections: [
      {
        title: 'Complete Kₙ',
        body: [
          'Every pair of distinct vertices is joined by an edge. It is the simple graph with the most edges possible for `n` vertices.',
          'It is regular: all its vertices have the same degree.',
        ],
        code: [
          'deg(v) = n − 1   (regular)',
          '|E(Kₙ)| = n(n − 1)/2',
        ],
      },
      {
        title: 'Bipartite Kₘ,ₙ',
        body: [
          'A graph is bipartite if its vertices can be split into `V₁` and `V₂` with no edges inside either part. This is equivalent to having no odd-length cycles.',
          'Each edge switches part, so a cycle only closes after an even number of them. Without odd cycles, splitting by the parity of `d(v)` in a BFS of each component is enough.',
          'In the complete bipartite graph `Kₘ,ₙ`, with `|V₁| = m` and `|V₂| = n`, every vertex of `V₁` is joined to every vertex of `V₂`: `|E| = m · n`.',
        ],
      },
      {
        title: 'Complement Ḡ',
        body: [
          'The complement `Ḡ` of a simple graph `G` has the same vertices and joins exactly the distinct pairs `G` does not.',
          'Together they make up all pairs: `|E(G)| + |E(Ḡ)| = n(n − 1)/2`. The complement of `Kₙ` is the edgeless graph.',
        ],
      },
    ],
    tryIt: [
      'Look at `Analysis`: `Complete` reads `Yes · K_5`, every vertex has degree 4 and there are 10 edges.',
      'Press `Complement Ḡ`: no edge is left. Go back with `Back to G`.',
      'Look at `Bipartite`: `No · odd cycle`, because any three vertices of K₅ form a triangle.',
    ],
  },
  euler: {
    lead: 'An Euler path uses every edge exactly once; if it ends where it started, it is a circuit. Euler studied the Königsberg bridges in 1735 and saw that the key lies in the degrees.',
    recall: 'The handshake lemma (7.3) guarantees that odd vertices come in an even number, and components (7.6) tell whether the edges form a single piece.',
    sections: [
      {
        title: 'Criterion',
        body: [
          'Isolated vertices do not count: what must be connected is the part of the graph that has edges. If the edges lie in two or more components, there is no path or circuit.',
          'In an open path, the two odd vertices are the start and the end.',
        ],
        table: {
          head: ['Exists', 'Condition (part with edges connected)'],
          rows: [
            ['Euler circuit', 'every vertex has even degree'],
            ['open Euler path', 'exactly two vertices of odd degree'],
            ['neither', 'more than two vertices of odd degree'],
          ],
        },
      },
      {
        title: 'Why degrees',
        body: [
          'Each time the walk passes through a vertex, it enters on one edge and leaves on another: it uses up two. If it is closed, every degree must be even; in an open one, only the start and end are odd.',
          'This proves the condition is necessary. That it is also sufficient is shown by Hierholzer’s construction, published in 1873.',
        ],
      },
      {
        title: 'Hierholzer’s algorithm',
        body: [
          'It follows unused edges until it closes a cycle. While edges remain, it opens another from an already visited vertex and splices it in.',
          'For an open path, it starts at one of the two odd vertices.',
          'It costs `O(|V| + |E|)` if used edges are marked and each vertex remembers how far it is in its list.',
        ],
      },
      {
        title: 'In a digraph',
        body: [
          'The part with arcs must be connected when directions are ignored. The lab does not assess this case: it shows `N/A · digraph`.',
        ],
        table: {
          head: ['Exists', 'Condition'],
          rows: [
            ['circuit', 'deg⁻ = deg⁺ at every vertex'],
            ['open path', 'start with deg⁺ − deg⁻ = 1, end with deg⁻ − deg⁺ = 1, the rest equal'],
          ],
        },
      },
    ],
    tryIt: [
      'Look at `Euler trail` in `Analysis`: the octahedron has 6 vertices of degree 4, so it has a circuit.',
      'With the `Delete` tool, remove one edge: its two endpoints drop to degree 3 and the status changes to `Euler path`.',
      'Remove another edge that shares no endpoint with the first: with four odd vertices there is no Euler path anymore.',
    ],
  },
};
