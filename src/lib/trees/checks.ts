import type { InvariantReport } from './types';
import type { BinaryModel } from './binary';
import { inorderKeys, subtreeHeight } from './binary';
import { msg, raw } from '../msg';

/** Verificación de orden BST y de enlaces padre ↔ hijo. */
export function checkBinarySearchOrder(m: BinaryModel): InvariantReport {
  const keys = inorderKeys(m);
  const sorted = keys.every((key, i) => i === 0 || keys[i - 1] < key);
  let linksOk = true;
  for (const id of Object.keys(m.nodes)) {
    const node = m.nodes[Number(id)];
    for (const child of [node.left, node.right]) {
      if (child !== null && m.nodes[child].parent !== node.id) linksOk = false;
    }
  }
  if (m.root !== null && m.nodes[m.root].parent !== null) linksOk = false;
  const checks = [
    { id: 'order', label: msg('bstOrder'), ok: sorted, value: sorted ? msg('bstSorted') : msg('bstUnsorted') },
    { id: 'links', label: msg('bstLinks'), ok: linksOk, value: linksOk ? msg('bstLinksOk') : msg('bstLinksBroken') },
  ];
  return { ok: checks.every((c) => c.ok), checks };
}

/** Verificación de equilibrio AVL: |bf| ≤ 1 en cada nodo y alturas almacenadas correctas. */
export function checkAvlBalance(m: BinaryModel): InvariantReport {
  let balanced = true;
  let heightsOk = true;
  for (const id of Object.keys(m.nodes)) {
    const node = m.nodes[Number(id)];
    const bf = subtreeHeight(m, node.left) - subtreeHeight(m, node.right);
    if (Math.abs(bf) > 1) balanced = false;
    if (node.height !== subtreeHeight(m, node.id)) heightsOk = false;
  }
  return {
    ok: balanced && heightsOk,
    checks: [
      { id: 'balance', label: raw('|bf| ≤ 1'), ok: balanced, value: balanced ? msg('avlBalanceOk') : msg('avlBalanceBad') },
      { id: 'heights', label: msg('avlHeights'), ok: heightsOk, value: heightsOk ? msg('avlHeightsOk') : msg('avlHeightsBad') },
    ],
  };
}
