import { makeDitherCanvas } from './dither';
import { layoutTree, type LayoutResult } from './trees/layout';
import type { NodeId, TreeVariant, TreeView, ViewNode } from './trees/types';

/* Renderer imperativo de ÁRBOL/LAB (PLAN_ARBOLLAB.md §2). Monocromo: sin color semántico. */

export interface TreeScene {
  view: TreeView;
  variant: TreeVariant;
  focus: NodeId[];
  path: NodeId[];
  pivot?: NodeId;
  showKeys: boolean;
  showHeight: boolean;
  showNulls: boolean;
  /** Si es false, el paso se dibuja de inmediato (prefers-reduced-motion o toggle). */
  animate: boolean;
}

const FG = '#f2f2f2';
const BG = '#050505';
const EDGE = 'rgba(242, 242, 242, 0.5)';
const EDGE_DIM = 'rgba(242, 242, 242, 0.16)';
const LABEL = 'rgba(242, 242, 242, 0.62)';
const PAD_X = 30;
const PAD_TOP = 26;
const PAD_BOTTOM = 40;
const TWEEN_MS = 240;
const FONT_KEY = '500 12px "JetBrains Mono", ui-monospace, monospace';
const FONT_SMALL = '500 10px "JetBrains Mono", ui-monospace, monospace';

type Pos = { x: number; y: number };

interface Frame {
  view: TreeView;
  layout: LayoutResult;
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export class TreeRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private scene: TreeScene | null = null;
  private current: Frame | null = null;
  private previous: Frame | null = null;
  private tweenStart = 0;
  private tweening = false;
  private pattern: CanvasPattern | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo obtener el contexto 2D del canvas.');
    this.ctx = ctx;
  }

  resize(width: number, height: number, dpr: number): void {
    if (width <= 0 || height <= 0) return;
    this.width = width;
    this.height = height;
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tile = makeDitherCanvas(FG, null, 0.55);
    this.pattern = this.ctx.createPattern(tile, 'repeat');
  }

  /** Fija la escena. Si cambia la vista y `animate` está activo, el paso anterior se interpola hasta el nuevo layout. */
  setScene(scene: TreeScene, now: number): void {
    if (this.current === null || this.current.view !== scene.view) {
      this.previous = scene.animate && this.current ? this.current : null;
      this.tweenStart = now;
      this.tweening = this.previous !== null;
      this.current = { view: scene.view, layout: layoutTree(scene.view) };
    }
    this.scene = scene;
  }

  /** Dibuja el cuadro en el instante `now`. Devuelve true mientras queda interpolación. */
  tick(now: number): boolean {
    if (!this.scene || !this.current || this.width <= 0) return false;
    const elapsed = now - this.tweenStart;
    const t = this.tweening ? Math.min(1, Math.max(0, elapsed / TWEEN_MS)) : 1;
    if (t >= 1) {
      this.previous = null;
      this.tweening = false;
    }
    this.draw(this.scene, this.current, this.previous, ease(t));
    return this.tweening;
  }

  private toPixels(p: Pos): Pos {
    return {
      x: PAD_X + p.x * (this.width - 2 * PAD_X),
      y: PAD_TOP + p.y * (this.height - PAD_TOP - PAD_BOTTOM),
    };
  }

  private unitWidth(frame: Frame): number {
    return (this.width - 2 * PAD_X) / Math.max(1, frame.layout.span);
  }

  private draw(scene: TreeScene, frame: Frame, previous: Frame | null, t: number): void {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, this.width, this.height);

    const view = frame.view;
    if (view.rootId === null) {
      ctx.fillStyle = LABEL;
      ctx.font = FONT_KEY;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Árbol vacío', this.width / 2, this.height / 2);
      return;
    }

    const pos = (id: NodeId): Pos => {
      const p = frame.layout.positions[id];
      if (!p) return { x: 0, y: 0 };
      const from = previous?.layout.positions[id];
      const target = this.toPixels(p);
      if (!from || t >= 1) return target;
      const start = this.toPixels(from);
      return { x: start.x + (target.x - start.x) * t, y: start.y + (target.y - start.y) * t };
    };

    const hasPath = scene.path.length > 0;
    const onPath = new Set(scene.path);
    const unit = this.unitWidth(frame);
    const radius = Math.min(17, Math.max(6, unit * 0.42));
    const trie = scene.variant === 'trie';
    const boxed = scene.variant === 'btree';

    /* Aristas: primero, debajo de los nodos. */
    const drawEdge = (parentId: NodeId, childId: NodeId, label: string | undefined, alpha: number) => {
      const a = pos(parentId);
      const b = pos(childId);
      const onRoute = onPath.has(parentId) && onPath.has(childId) && scene.path.indexOf(childId) === scene.path.indexOf(parentId) + 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = onRoute ? FG : hasPath ? EDGE_DIM : EDGE;
      ctx.lineWidth = onRoute ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      if (label) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        ctx.font = FONT_KEY;
        const w = ctx.measureText(label).width + 8;
        ctx.fillStyle = BG;
        ctx.fillRect(mx - w / 2, my - 9, w, 18);
        ctx.fillStyle = FG;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, mx, my);
      }
      ctx.restore();
    };

    for (const id of Object.keys(view.nodes)) {
      const node = view.nodes[Number(id)];
      const alpha = previous && !previous.view.nodes[Number(id)] ? t : 1;
      node.children.forEach((child, i) => {
        if (child === null) return;
        drawEdge(node.id, child, trie ? node.edgeLabels?.[i] : undefined, alpha);
      });
    }

    /* Huecos NIL/nulos: cuadrado hueco en la posición del hueco. */
    if (scene.showNulls && !trie && !boxed) {
      for (const hole of frame.layout.holes) {
        const p = this.toPixels(hole);
        const parentDimmed = hasPath && !onPath.has(hole.parent);
        ctx.save();
        ctx.globalAlpha = parentDimmed ? 0.3 : 0.7;
        ctx.strokeStyle = FG;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 3, p.y - 3, 6, 6);
        ctx.restore();
      }
    }

    /* Nodos. */
    for (const id of Object.keys(view.nodes)) {
      const node = view.nodes[Number(id)];
      const alpha = previous && !previous.view.nodes[Number(id)] ? t : 1;
      const dimmed = hasPath && !onPath.has(node.id);
      const p = pos(node.id);
      this.drawNode(node, p, { radius, unit, alpha: dimmed ? alpha * 0.4 : alpha }, scene, frame, node.id);
    }

    /* Nodos que salen (aparecían en el paso anterior): se desvanecen. */
    if (previous && t < 1) {
      for (const id of Object.keys(previous.view.nodes)) {
        const node = previous.view.nodes[Number(id)];
        if (view.nodes[Number(id)]) continue;
        const p = this.toPixels(previous.layout.positions[Number(id)]);
        this.drawNode(node, p, { radius, unit, alpha: 1 - t }, scene, previous, node.id);
      }
    }
  }

  private drawNode(
    node: ViewNode,
    p: Pos,
    opts: { radius: number; unit: number; alpha: number },
    scene: TreeScene,
    frame: Frame,
    id: NodeId,
  ): void {
    const { ctx } = this;
    const focused = scene.focus.includes(id);
    const isPivot = scene.pivot === id;
    const isTrie = scene.variant === 'trie';
    const isBoxed = scene.variant === 'btree';
    ctx.save();
    ctx.globalAlpha = opts.alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isBoxed) {
      const cell = Math.min(44, Math.max(16, opts.unit * 0.92));
      const w = cell * node.keys.length;
      const h = 26;
      const x = p.x - w / 2;
      const y = p.y - h / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fillStyle = focused ? FG : BG;
      ctx.fill();
      ctx.strokeStyle = FG;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      node.keys.forEach((k, i) => {
        if (i > 0) {
          ctx.beginPath();
          ctx.moveTo(x + i * cell, y);
          ctx.lineTo(x + i * cell, y + h);
          ctx.strokeStyle = focused ? BG : FG;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.font = FONT_KEY;
        ctx.fillStyle = focused ? BG : FG;
        ctx.fillText(k, x + (i + 0.5) * cell, p.y + 0.5);
      });
      if (focused) {
        ctx.beginPath();
        ctx.roundRect(x - 5, y - 5, w + 10, h + 10, 4);
        ctx.strokeStyle = FG;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const r = isTrie ? Math.min(14, Math.max(8, opts.radius * 0.85)) : opts.radius;

    if (isPivot) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 7, 0, Math.PI * 2);
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = FG;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (focused) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = FG;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    if (focused) {
      ctx.fillStyle = FG;
    } else if (node.mark === 'red' && this.pattern) {
      ctx.fillStyle = this.pattern;
    } else if (node.mark === 'black') {
      ctx.fillStyle = '#0b0b0b';
    } else {
      ctx.fillStyle = BG;
    }
    ctx.fill();
    ctx.strokeStyle = FG;
    ctx.lineWidth = node.mark === 'black' ? 1 : 1.2;
    ctx.stroke();

    if (node.mark === 'terminal') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 3, 0, Math.PI * 2);
      ctx.strokeStyle = FG;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    /* Texto dentro del disco. */
    ctx.fillStyle = focused ? BG : FG;
    if (isTrie) {
      if (frame.view.rootId === id) {
        ctx.font = FONT_KEY;
        ctx.fillText('ε', p.x, p.y + 0.5);
      }
    } else if (scene.showKeys && node.keys.length > 0) {
      ctx.font = r < 9 ? FONT_SMALL : FONT_KEY;
      ctx.fillText(node.keys[0], p.x, p.y + 0.5);
    }

    /* Anotaciones: rojo (R), altura (h), badge (bf o índice). */
    ctx.font = FONT_SMALL;
    ctx.fillStyle = LABEL;
    if (node.mark === 'red') {
      ctx.fillText('R', p.x - r - 8, p.y - r);
    }
    if (scene.showHeight && node.height !== undefined) {
      ctx.textAlign = 'left';
      ctx.fillText(`h${node.height}`, p.x + r + 4, p.y - r);
      ctx.textAlign = 'center';
    }
    const showBadge = (scene.variant === 'avl' || scene.variant === 'heap') && node.badge;
    if (showBadge) {
      ctx.fillText(node.badge as string, p.x, p.y + r + 12);
    }
    ctx.restore();
  }
}
