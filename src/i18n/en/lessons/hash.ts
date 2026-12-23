import type { LessonTheory } from '../../es/lessons';

export const hash: Record<string, LessonTheory> = {
  'funcion-hash': {
    lead: 'A hash table stores each key in a slot computed from the key itself. If that computation is O(1), keys spread well and the table is not too full, search, insert and delete cost O(1) on average.',
    recall:
      'An array gives direct access when the index is known (1.3). Here the index is not known in advance: it is computed from the key.',
    sections: [
      {
        title: 'From key to slot',
        body: [
          'A hash function `h` turns the key into an index from `0` to `m − 1`, where `m` is the table’s capacity. The table is an array: with the index, access is direct.',
          'The division method, `h(k) = k mod m`, is the simplest one and the one the lab uses. For negative keys it takes the non-negative remainder: `h(−3) = 8` when `m = 11`.',
        ],
        code: ['h(k) = k mod m', '', 'h(13) = 13 mod 11 = 2', 'h(22) = 22 mod 11 = 0', 'h(33) = 33 mod 11 = 0   ← collides with 22'],
      },
      {
        title: 'Why a prime m',
        body: [
          'Real keys often follow patterns. With `m = 20`, multiples of 10 only land in slots 0 and 10; with `m = 16`, `k mod m` only looks at the 4 low bits.',
          'A prime `m` shares no divisor with those strides (unless they are multiples of `m`), so the keys spread over the whole table. It should also not be close to a power of 2 or of 10.',
        ],
      },
      {
        title: 'Collisions',
        body: [
          'Two different keys with the same `h(k)` collide. With more possible keys than slots, no function can stop some of them from sharing a slot (pigeonhole principle), so every hash table needs a strategy to resolve them: chaining (4.2) or open addressing (4.3–4.5).',
        ],
      },
    ],
    tryIt: [
      'The lab has `Insert` ready with key 13: run it and read the formula chip, `h(13) = 13 mod 11 = 2`.',
      'Insert 55: `55 mod 11 = 0`, so it is chained after 22, 33 and 44, which already collided.',
      'Open `Representations` → `Distribution` and see how many buckets stay empty while others pile up keys.',
    ],
  },
  encadenamiento: {
    lead: 'With chaining, each slot (bucket) holds a linked list with every key that lands in it. A collision is no longer a problem: the key is added to the list.',
    recall:
      'Each bucket is a singly linked list (2.2) with its linear search (2.3). The difference: instead of one long list there are `m` short ones, and `h(k)` (4.1) says which one to walk.',
    sections: [
      {
        title: 'Operations',
        body: [
          'All three operations compute `h(k)` and work only on chain `T[h(k)]`. Insert walks it before linking, so that the key is not duplicated.',
        ],
        code: ['insert(k): if absent, link at the end', 'search(k): walk until k or NULL', 'delete(k): unlink k from T[h(k)]'],
      },
      {
        title: 'Cost 1 + α',
        body: [
          'The load factor `α = n/m` (`n` keys, `m` buckets) is the average chain length. To bound the cost, simple uniform hashing is assumed: each key is equally likely to land in any bucket, independently of the others.',
          'Under that assumption, an unsuccessful search walks `α` nodes on average and a successful one about `1 + α/2`. Adding the computation of `h(k)`, the expected cost is `O(1 + α)`: constant while `α` stays bounded.',
          'This is an average, not a guarantee. In the worst case every key lands in the same bucket and the table turns into a list: `O(n)`.',
        ],
      },
      {
        title: 'α can exceed 1',
        body: [
          'Chains grow without bound, so the table never fills up; it only gets slower. That is why it should be resized once `α` passes a threshold: the lab warns when `α > 1`, but never resizes on its own.',
        ],
      },
    ],
    tryIt: [
      'Run `Search` with key 27: `h(27) = 5` and the search walks chain 5 → 16 → 27, with three comparisons.',
      'Search for 38: it also lands in bucket 5, walks the whole chain and ends unsuccessfully.',
      'In `Analysis`, the measured cost of a hit (1.86) is above the expected one (1.32): this seed piles keys into buckets 0 and 5, against the uniformity assumption.',
    ],
  },
  'sondeo-lineal': {
    lead: 'Open addressing has no lists: every key lives in the array itself. If slot `h(k)` is taken, another one is tried following a probe sequence, and the simplest sequence is linear.',
    recall:
      'The function `h` and the collisions are those of 4.1, but there are no chains any more. The array is walked wrapping around with `mod m`, as in the circular queue (3.4).',
    sections: [
      {
        title: 'Probe sequence',
        body: [
          'Probe `i` (for `i = 0, 1, 2…`) visits `(h(k) + i) mod m`: the home slot and then the following ones, wrapping around at the end. Insert takes the first free slot it finds; search ends at the key, at an empty slot or after `m` probes.',
        ],
        code: [
          'h(k, i) = (h(k) + i) mod m',
          '',
          'h(55, 0) = 0   taken (22)',
          'h(55, 1) = 1   taken (33)',
          'h(55, 2) = 2   taken (44)',
          'h(55, 3) = 3   free → 55',
        ],
      },
      {
        title: 'Primary clustering',
        body: [
          'Colliding keys form contiguous runs of taken slots (clusters). A key that lands inside a cluster has to walk to its end and makes it one slot longer: big clusters grow faster than small ones.',
          'In return, linear probing walks contiguous memory and makes very good use of the cache.',
        ],
      },
      {
        title: 'Expected cost',
        body: [
          'Here `α = n/m` is the fraction of taken slots and never exceeds 1. If `h` spreads uniformly, Knuth estimates `½(1 + 1/(1 − α))` probes for a hit and `½(1 + 1/(1 − α)²)` for a miss or an insertion.',
          'The second one grows with the square because the end of the cluster has to be reached. Above `α ≈ 0.7` the cost shoots up.',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with key 55: `h(55) = 0` and it walks cluster 0–2 up to slot 3, with four probes.',
      'Turn on `Clusters` in the header: cluster 0–3 ends just one slot before cluster 5–7.',
      'Look at `α`: with 8 keys in 11 slots it exceeds 0.7 and `Analysis` recommends resizing.',
    ],
  },
  'sondeo-cuadratico': {
    lead: 'Quadratic probing jumps further and further from `h(k)`: 1, 4, 9… slots. Colliding keys therefore do not form contiguous runs.',
    recall:
      'Linear probing (4.3) moves one slot at a time and builds clusters. Only the sequence changes here: the offset is `i²` instead of `i`.',
    sections: [
      {
        title: 'Sequence',
        body: [
          'The jumps grow, so a key that lands at the start of a taken run leaves it quickly: primary clustering disappears.',
        ],
        code: ['h(k, i) = (h(k) + i²) mod m', '', 'h(55, i) for i = 0…5:  0, 1, 4, 9, 5, 3', 'taken up to i = 4; slot 3 is free'],
      },
      {
        title: 'Secondary clustering',
        body: [
          'Two keys with the same `h(k)` follow exactly the same jumps, so they compete for the same slots. It is a milder effect than primary clustering, but it exists: only a key-dependent step removes it (4.5).',
        ],
      },
      {
        title: 'The α ≤ 0.5 condition',
        body: [
          'The sequence `i² mod m` does not cover every slot: with a prime `m` greater than 2 it visits exactly `⌈m/2⌉` distinct ones, because `i` and `m − i` lead to the same slot.',
          'If fewer than those `⌈m/2⌉` slots are taken (`α ≤ 0.5`), one of the sequence is free. Above that threshold an insertion may fail even though free slots remain.',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with key 55 and follow the jumps 0 → 1 → 4 → 9 → 5 → 3 with `Probes` turned on.',
      'Look at `Analysis`: the table already has `α > 0.5`, this strategy’s threshold.',
      'Insert 66, which also starts at 0: it repeats 55’s jumps and never visits the free slots 2, 7 and 8, so the insertion fails.',
    ],
  },
  'doble-hash': {
    lead: 'Double hashing uses a second function to decide the size of the step. Two keys that collide on `h(k)` almost never share the step too, so they follow different paths.',
    recall:
      'Quadratic probing (4.4) avoids primary clusters, but two keys with the same `h(k)` repeat the same jumps. Here the step also depends on the key.',
    sections: [
      {
        title: 'Sequence',
        body: [
          '`h₂` is never 0, since the sequence would not move. It must also be coprime with `m`: if they share a divisor, the sequence returns to the start without covering the table.',
          'With a prime `m`, any step between 1 and `m − 1` meets both and visits all `m` slots. The lab takes as `R` the largest prime below `m`.',
        ],
        code: [
          'h(k, i) = (h(k) + i · h₂(k)) mod m',
          'h₂(k)   = R − (k mod R),  R prime < m',
          '',
          'm = 11, R = 7',
          'h(66) = 0,  h₂(66) = 7 − (66 mod 7) = 4',
          'h(66, i):  0, 4, 8',
        ],
      },
      {
        title: 'Expected cost',
        body: [
          'Since the step depends on the key, the table behaves almost as under uniform hashing, where each key would get a random permutation as its probe sequence.',
          'Under that ideal assumption, at most `1/(1 − α)` probes are expected for a miss and `(1/α) · ln(1/(1 − α))` for a hit. The real price is a second hash evaluation per operation.',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with key 66: the chip shows `h₂(66) = 4` and the sequence 0 → 4 → 8, with three probes.',
      'Insert 55, which also starts at 0: since `h₂(55) = 1`, it follows another path and takes slot 1.',
      'Compare: with linear probing, 66 would have needed four probes on the same seed.',
    ],
  },
  'borrado-lapidas': {
    lead: 'In open addressing, the slot of a deleted key cannot simply be emptied: that would break the probe sequence of every key that went past it. A tombstone is left instead.',
    recall:
      'In a list, a node is deleted by bypassing it (2.3). Here there are no links: the probe sequence (4.3) is the only path to each key.',
    sections: [
      {
        title: 'The problem',
        body: [
          'A search stops at the first empty slot. If 44 reached slot 2 going through 0 and 1, and slot 1 is emptied, a search for 44 would stop at 1 and conclude it is not there.',
        ],
      },
      {
        title: 'Tombstones',
        body: [
          'Deleting marks the slot as a tombstone. A search skips it and keeps probing; an insertion may reuse the first tombstone on its path, after probing up to an empty slot to check that the key is not further along.',
        ],
        code: ['empty      → search stops', 'taken      → compare and go on', 'tombstone  → search goes on; insert may reuse it'],
      },
      {
        title: 'Hidden cost',
        body: [
          'Tombstones count neither in `n` nor in `α = n/m`, but they lengthen probes just as a key does. A table with a low `α` can be slow if it holds many of them.',
          'After many deletions it is worth rebuilding: resizing (4.7) reinserts only the live keys and drops the tombstones.',
        ],
      },
    ],
    tryIt: [
      'Run `Delete` with key 33: slot 1 becomes a tombstone.',
      'Search for 44: the search goes through 0, skips the tombstone at 1 and finds it at 2.',
      'Insert 55: it probes 0, 1, 2 and 3; finding 3 empty, it knows 55 is absent and stores it in the tombstone at slot 1.',
    ],
  },
  'factor-carga': {
    lead: 'The load factor `α = n/m` measures how full the table is and drives its cost. Once it passes a threshold, a bigger table is created and every key is reinserted.',
    recall:
      'It is the doubling of the dynamic array (1.4), driven by the `α` of chaining (4.2) and probing. The difference: keys are not copied but reinserted, which also drops tombstones (4.6).',
    sections: [
      {
        title: 'α and expected probes',
        body: [
          'Cost does not grow linearly with `α`: it shoots up as `α` nears 1. That is why each strategy sets a threshold; the lab uses 1 for chaining, 0.7 for linear probing and double hashing, and 0.5 for quadratic probing.',
          'The table compares the formulas of 4.3 and 4.5: expected values under uniform hashing, not measurements of a particular table.',
        ],
        table: {
          head: ['α', 'Linear · hit', 'Linear · miss', 'Double · miss'],
          rows: [
            ['0.25', '1.17', '1.39', '1.33'],
            ['0.50', '1.50', '2.50', '2.00'],
            ['0.70', '2.17', '6.06', '3.33'],
            ['0.90', '5.50', '50.50', '10.00'],
          ],
        },
      },
      {
        title: 'Resizing',
        body: [
          'A new capacity `m′` is chosen (in the lab, the smallest prime ≥ `2m`) and every key is reinserted. Since `m` changes, `h(k)` changes: slots cannot be copied one to one, each key’s position has to be recomputed. It costs `O(n + m)` and the tombstones disappear.',
        ],
        code: ['m′ = nextPrime(2m)', 'for each key k in T:', '    insert k into T′ with h(k) = k mod m′'],
      },
      {
        title: 'Amortized cost',
        body: [
          'Because `m` doubles, about `m` cheap insertions fit between two resizes, and the `O(n + m)` cost of reinserting is spread among them.',
          'Under uniform hashing, insertion thus costs `O(1)` expected amortized, like a dynamic array’s `push` (1.4). The lab does not resize on its own: run `Resize`.',
        ],
      },
    ],
    tryIt: [
      'Run `Resize`: `m` goes from 11 to 23 and the 6 keys are reinserted one by one with the new `h(k)`.',
      'In `Analysis`, `α` drops from 0.55 to 0.26 and the expected probes of a miss from 2.92 to 1.42.',
      'Press `Undo` and insert two new keys: with 8 of 11, `α` exceeds 0.7 and `Analysis` warns that resizing is due.',
    ],
  },
};
