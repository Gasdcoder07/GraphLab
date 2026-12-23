import {
  JELLY_DAMPING,
  JELLY_REST_EPSILON,
  JELLY_STIFFNESS,
  PULSE_RADIUS,
  PULSE_SPEED_PX_PER_MS,
  applyJelly,
  buildDotGridBackground,
  createJelly,
  drawShadedSphere,
  pointAlongSegments,
  stepJelly,
  type JellyState,
} from './canvasShared';
import { DARK_PALETTE, type CanvasPalette } from './canvasPalette';
import { makeDitherCanvas } from './dither';
import { layoutTree, type LayoutResult } from './trees/layout';
import { bfsEdges, pathTo, subtreeOf } from './trees/pick';
import type { NodeId, TreeVariant, TreeView, ViewNode } from './trees/types';

/*
 * Renderer imperativo de ÁRBOL/LAB (DESIGN.md Parte VII). Comparte con el lienzo
 * de grafos la esfera sombreada, el fondo con retícula, el halo de hover, la
 * gelatina al arrastrar y el pulso de recorrido. Monocromo: sin color semántico.
 */

export type Pos = { x: number; y: number };

/** Variantes que sabe dibujar el renderer: las de ÁRBOL/LAB y el heap de HEAP/LAB. */
export type TreeRenderVariant = TreeVariant | 'heap';

export interface TreeScene {
  view: TreeView;
  variant: TreeRenderVariant;
  focus: NodeId[];
  path: NodeId[];
  pivot?: NodeId;
  showKeys: boolean;
  showHeight: boolean;
  showNulls: boolean;
  /** Si es false, el paso se dibuja de inmediato (prefers-reduced-motion o toggle). */
  animate: boolean;
  /** Nodo bajo el cursor: resalta su subárbol y la ruta desde la raíz. */
  hoveredId: NodeId | null;
  /** Nodo arrastrado: sigue al puntero y vuelve con muelle al soltarlo. */
  draggingId: NodeId | null;
  pointer: Pos | null;
  /** false con prefers-reduced-motion: sin pulso ni deformaciones animadas. */
  motion: boolean;
}

export interface TreeHit {
  id: NodeId;
  /** Celda pulsada dentro de un nodo multiclave (B-tree); 0 en el resto. */
  keyIndex: number;
}

const EDGE_WIDTH = 1.5;
const HIGHLIGHT_WIDTH = 2.4;
const DIM_EDGE_ALPHA = 0.24;
const DIM_NODE_ALPHA = 0.4;
const PAD_X = 34;
const PAD_TOP = 64;
const PAD_BOTTOM = 40;
const TWEEN_MS = 240;
const BOX_HEIGHT = 26;
const FONT_KEY = '700 12px "JetBrains Mono", ui-monospace, monospace';
const FONT_KEY_SMALL = '700 10px "JetBrains Mono", ui-monospace, monospace';
const FONT_SMALL = '500 10px "JetBrains Mono", ui-monospace, monospace';

interface Frame {
  view: TreeView;
  layout: LayoutResult;
}

interface Spring {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

type Drawn =
  | { kind: 'disc'; x: number; y: number; r: number }
  | { kind: 'box'; x: number; y: number; w: number; h: number; cell: number };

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
  private background: HTMLCanvasElement | null = null;
  private drawn = new Map<NodeId, Drawn>();
  private offsets = new Map<NodeId, Spring>();
  private jelly = new Map<NodeId, JellyState>();
  private lastFrameAt = 0;
  private pulseKey = '';
  private pulseStartedAt = 0;
  /** Hay pulso en marcha: el bucle debe seguir. */
  private pulsing = false;

  private palette: CanvasPalette = DARK_PALETTE;
  private emptyText = { title: '', hint: '' };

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
    this.ctx.imageSmoothingEnabled = true;
    this.buildCaches();
  }

  /** Textos del estado vacío en el idioma activo. */
  setEmptyText(title: string, hint: string): void {
    this.emptyText = { title, hint };
  }

  /** Cambia la paleta del tema y rehace fondo y tramado. El llamador redibuja. */
  setPalette(palette: CanvasPalette): void {
    this.palette = palette;
    if (this.width > 0 && this.height > 0) this.buildCaches();
  }

  private buildCaches(): void {
    /* Tramado en color de recorte sobre la esfera: el rojo se lee por textura, no por color. */
    const tile = makeDitherCanvas(this.palette.cutout, null, 0.5);
    this.pattern = this.ctx.createPattern(tile, 'repeat');
    this.background = buildDotGridBackground(this.width, this.height, this.palette);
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

  /** Dibuja el cuadro en el instante `now`. Devuelve true mientras quede movimiento (tween, muelle o gelatina). */
  tick(now: number): boolean {
    if (!this.scene || !this.current || this.width <= 0) return false;
    const elapsed = now - this.tweenStart;
    const t = this.tweening ? Math.min(1, Math.max(0, elapsed / TWEEN_MS)) : 1;
    if (t >= 1) {
      this.previous = null;
      this.tweening = false;
    }
    const dt = Math.min(1 / 30, Math.max(0, (now - this.lastFrameAt) / 1000));
    this.lastFrameAt = now;
    this.updateSprings(this.scene, this.current, this.previous, ease(t), dt);
    this.draw(this.scene, this.current, this.previous, ease(t), now);
    return this.tweening || this.pulsing || this.offsets.size > 0 || this.jelly.size > 0;
  }

  /** Nodo bajo (x, y) según el último cuadro dibujado; los de encima ganan. */
  hitTest(x: number, y: number): TreeHit | null {
    const entries = [...this.drawn.entries()];
    for (let i = entries.length - 1; i >= 0; i--) {
      const [id, d] = entries[i];
      if (d.kind === 'disc') {
        if (Math.hypot(d.x - x, d.y - y) <= d.r + 6) return { id, keyIndex: 0 };
      } else {
        const left = d.x - d.w / 2;
        const top = d.y - d.h / 2;
        if (x >= left - 4 && x <= left + d.w + 4 && y >= top - 4 && y <= top + d.h + 4) {
          const keyIndex = Math.min(Math.floor(Math.max(0, x - left) / d.cell), Math.round(d.w / d.cell) - 1);
          return { id, keyIndex };
        }
      }
    }
    return null;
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

  /** Posición del layout (interpolada durante el tween), sin el desplazamiento del arrastre. */
  private basePos(id: NodeId, frame: Frame, previous: Frame | null, t: number): Pos {
    const p = frame.layout.positions[id];
    if (!p) return { x: 0, y: 0 };
    const target = this.toPixels(p);
    const from = previous?.layout.positions[id];
    if (!from || t >= 1) return target;
    const start = this.toPixels(from);
    return { x: start.x + (target.x - start.x) * t, y: start.y + (target.y - start.y) * t };
  }

  /** Arrastre elástico: el nodo sigue al puntero y, al soltarlo, un muelle lo devuelve al layout. */
  private updateSprings(scene: TreeScene, frame: Frame, previous: Frame | null, t: number, dt: number): void {
    const dragId = scene.draggingId !== null && frame.view.nodes[scene.draggingId] ? scene.draggingId : null;

    if (dragId !== null && scene.pointer) {
      const base = this.basePos(dragId, frame, previous, t);
      const spring = this.offsets.get(dragId) ?? { x: 0, y: 0, vx: 0, vy: 0 };
      spring.x = scene.pointer.x - base.x;
      spring.y = scene.pointer.y - base.y;
      spring.vx = 0;
      spring.vy = 0;
      this.offsets.set(dragId, spring);
    }

    for (const [id, spring] of this.offsets) {
      if (!frame.view.nodes[id]) {
        this.offsets.delete(id);
        continue;
      }
      if (id === dragId) continue;
      if (!scene.motion || dt === 0) {
        if (!scene.motion) this.offsets.delete(id);
        continue;
      }
      spring.vx += (-JELLY_STIFFNESS * spring.x - JELLY_DAMPING * spring.vx) * dt;
      spring.vy += (-JELLY_STIFFNESS * spring.y - JELLY_DAMPING * spring.vy) * dt;
      spring.x += spring.vx * dt;
      spring.y += spring.vy * dt;
      const rest =
        Math.hypot(spring.x, spring.y) < 0.2 && Math.hypot(spring.vx, spring.vy) < JELLY_REST_EPSILON * 1000;
      if (rest) this.offsets.delete(id);
    }

    if (!scene.motion) {
      this.jelly.clear();
      return;
    }
    if (dragId !== null && !this.jelly.has(dragId)) {
      const p = this.displayPos(dragId, frame, previous, t);
      this.jelly.set(dragId, createJelly(p.x, p.y));
    }
    if (dt === 0) return;
    for (const [id, state] of this.jelly) {
      if (!frame.view.nodes[id]) {
        this.jelly.delete(id);
        continue;
      }
      const p = this.displayPos(id, frame, previous, t);
      if (stepJelly(state, id === dragId, p.x, p.y, dt)) this.jelly.delete(id);
    }
  }

  private displayPos(id: NodeId, frame: Frame, previous: Frame | null, t: number): Pos {
    const base = this.basePos(id, frame, previous, t);
    const offset = this.offsets.get(id);
    return offset ? { x: base.x + offset.x, y: base.y + offset.y } : base;
  }

  /** Secuencia de aristas del pulso: la ruta del paso o, si no hay, BFS desde el nodo bajo el cursor (o la raíz). */
  private pulseSequence(scene: TreeScene, view: TreeView): [NodeId, NodeId][] {
    if (scene.path.length > 1) {
      const pairs: [NodeId, NodeId][] = [];
      for (let i = 1; i < scene.path.length; i++) {
        const parent = view.nodes[scene.path[i - 1]];
        if (parent && parent.children.includes(scene.path[i])) pairs.push([scene.path[i - 1], scene.path[i]]);
      }
      if (pairs.length > 0) return pairs;
    }
    const start = scene.hoveredId !== null && view.nodes[scene.hoveredId] ? scene.hoveredId : view.rootId;
    return bfsEdges(view, start);
  }

  private trim(d: Drawn | undefined): number {
    if (!d) return 0;
    return d.kind === 'disc' ? d.r : d.h / 2;
  }

  private draw(scene: TreeScene, frame: Frame, previous: Frame | null, t: number, now: number): void {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.background) ctx.drawImage(this.background, 0, 0, this.width, this.height);
    this.drawn.clear();
    this.pulsing = false;

    const view = frame.view;
    if (view.rootId === null) {
      this.drawEmptyState();
      return;
    }

    const pos = (id: NodeId): Pos => this.displayPos(id, frame, previous, t);
    const trie = scene.variant === 'trie';
    const boxed = scene.variant === 'btree';
    const unit = this.unitWidth(frame);
    const baseRadius = Math.min(17, Math.max(6, unit * 0.42));
    const discRadius = trie ? Math.min(14, Math.max(8, baseRadius * 0.85)) : baseRadius;

    /* Énfasis: el hover (subárbol + ruta desde la raíz) manda sobre la ruta del paso. */
    const hovered = scene.hoveredId !== null && view.nodes[scene.hoveredId] ? scene.hoveredId : null;
    let emphasis: Set<NodeId> | null = null;
    let isEmphasizedEdge: (parent: NodeId, child: NodeId) => boolean = () => false;
    if (hovered !== null) {
      const set = subtreeOf(view, hovered);
      pathTo(view, hovered).forEach((id) => set.add(id));
      emphasis = set;
      isEmphasizedEdge = (parent, child) => set.has(parent) && set.has(child);
    } else if (scene.path.length > 0) {
      emphasis = new Set(scene.path);
      const path = scene.path;
      isEmphasizedEdge = (parent, child) => {
        const i = path.indexOf(parent);
        return i >= 0 && path[i + 1] === child;
      };
    }

    /* Geometría provisional de cada nodo (para recortar aristas y el pulso). */
    for (const id of Object.keys(view.nodes)) {
      const node = view.nodes[Number(id)];
      const p = pos(node.id);
      const active = hovered === node.id || scene.draggingId === node.id;
      if (boxed) {
        const cell = Math.min(44, Math.max(16, unit * 0.92));
        this.drawn.set(node.id, { kind: 'box', x: p.x, y: p.y, w: cell * Math.max(1, node.keys.length), h: BOX_HEIGHT, cell });
      } else {
        this.drawn.set(node.id, { kind: 'disc', x: p.x, y: p.y, r: active ? discRadius + 2 : discRadius });
      }
    }

    /* Pulso de recorrido. */
    let pulse: { parent: NodeId; child: NodeId; x: number; y: number } | null = null;
    if (scene.motion) {
      const sequence = this.pulseSequence(scene, view);
      const key = sequence.map(([a, b]) => `${a}>${b}`).join('|');
      if (key !== this.pulseKey) {
        this.pulseKey = key;
        this.pulseStartedAt = now;
      }
      const segments = sequence.map(([a, b]) => {
        const pa = pos(a);
        const pb = pos(b);
        const length = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
        const ux = (pb.x - pa.x) / length;
        const uy = (pb.y - pa.y) / length;
        const ta = Math.min(length / 2, this.trim(this.drawn.get(a)));
        const tb = Math.min(length / 2, this.trim(this.drawn.get(b)));
        return { ax: pa.x + ux * ta, ay: pa.y + uy * ta, bx: pb.x - ux * tb, by: pb.y - uy * tb };
      });
      this.pulsing = segments.length > 0;
      const at = pointAlongSegments(segments, (now - this.pulseStartedAt) * PULSE_SPEED_PX_PER_MS);
      if (at) pulse = { parent: sequence[at.index][0], child: sequence[at.index][1], x: at.x, y: at.y };
    }

    /* Aristas: primero, debajo de los nodos. */
    for (const id of Object.keys(view.nodes)) {
      const node = view.nodes[Number(id)];
      const appear = previous && !previous.view.nodes[node.id] ? t : 1;
      node.children.forEach((child, i) => {
        if (child === null || !view.nodes[child]) return;
        const highlighted =
          isEmphasizedEdge(node.id, child) || (pulse !== null && pulse.parent === node.id && pulse.child === child);
        const dimmed = emphasis !== null && !highlighted;
        this.drawEdge(pos(node.id), pos(child), trie ? node.edgeLabels?.[i] : undefined, {
          alpha: appear * (dimmed ? DIM_EDGE_ALPHA : 1),
          highlighted,
        });
      });
    }

    if (pulse) {
      ctx.save();
      ctx.fillStyle = this.palette.fgStrong;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, PULSE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* Huecos NIL/nulos: cuadrado hueco en la posición del hueco. */
    if (scene.showNulls && !trie && !boxed) {
      for (const hole of frame.layout.holes) {
        const p = this.toPixels(hole);
        const parentDimmed = emphasis !== null && !emphasis.has(hole.parent);
        ctx.save();
        ctx.globalAlpha = parentDimmed ? 0.3 : 0.7;
        ctx.strokeStyle = this.palette.fg;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 3, p.y - 3, 6, 6);
        ctx.restore();
      }
    }

    /* Nodos: el arrastrado y el de hover se dibujan al final, por encima. */
    const order = Object.keys(view.nodes)
      .map(Number)
      .sort((a, b) => Number(a === scene.draggingId || a === hovered) - Number(b === scene.draggingId || b === hovered));
    for (const id of order) {
      const node = view.nodes[id];
      const appear = previous && !previous.view.nodes[id] ? t : 1;
      const dimmed = emphasis !== null && !emphasis.has(id);
      this.drawNode(node, pos(id), {
        radius: discRadius,
        unit,
        alpha: dimmed ? appear * DIM_NODE_ALPHA : appear,
        hovered: hovered === id,
        dragging: scene.draggingId === id,
      }, scene, frame);
    }

    /* Nodos que salen (aparecían en el paso anterior): se desvanecen. */
    if (previous && t < 1) {
      for (const id of Object.keys(previous.view.nodes)) {
        const node = previous.view.nodes[Number(id)];
        if (view.nodes[node.id]) continue;
        const p = this.toPixels(previous.layout.positions[node.id]);
        this.drawNode(node, p, { radius: discRadius, unit, alpha: 1 - t, hovered: false, dragging: false }, scene, previous, false);
      }
    }
  }

  private drawEdge(a: Pos, b: Pos, label: string | undefined, opts: { alpha: number; highlighted: boolean }): void {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = opts.alpha;
    ctx.strokeStyle = opts.highlighted ? this.palette.fgStrong : this.palette.edge;
    ctx.lineWidth = opts.highlighted ? HIGHLIGHT_WIDTH : EDGE_WIDTH;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    if (label) {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      ctx.font = FONT_KEY;
      const w = ctx.measureText(label).width + 10;
      ctx.beginPath();
      ctx.roundRect(mx - w / 2, my - 9, w, 18, 3);
      ctx.fillStyle = this.palette.cutout;
      ctx.fill();
      ctx.strokeStyle = opts.highlighted ? this.palette.fgStrong : this.palette.rule;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = this.palette.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mx, my + 0.5);
    }
    ctx.restore();
  }

  /** Halo suave del nodo activo (hover, arrastre o foco), como en el lienzo de grafos. */
  private drawHalo(p: Pos, r: number, strong: boolean, box?: { w: number; h: number }): void {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha *= strong ? 0.32 : 0.16;
    ctx.fillStyle = this.palette.halo;
    ctx.beginPath();
    if (box) ctx.roundRect(p.x - box.w / 2 - 10, p.y - box.h / 2 - 10, box.w + 20, box.h + 20, 12);
    else ctx.arc(p.x, p.y, r + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawNode(
    node: ViewNode,
    p: Pos,
    opts: { radius: number; unit: number; alpha: number; hovered: boolean; dragging: boolean },
    scene: TreeScene,
    frame: Frame,
    record = true,
  ): void {
    const { ctx } = this;
    const id = node.id;
    const focused = scene.focus.includes(id);
    const isPivot = scene.pivot === id;
    const active = opts.hovered || opts.dragging;
    ctx.save();
    ctx.globalAlpha = opts.alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (scene.variant === 'btree') {
      const cell = Math.min(44, Math.max(16, opts.unit * 0.92));
      const w = cell * Math.max(1, node.keys.length);
      const h = BOX_HEIGHT;
      const x = p.x - w / 2;
      const y = p.y - h / 2;
      if (record) this.drawn.set(id, { kind: 'box', x: p.x, y: p.y, w, h, cell });

      applyJelly(ctx, p.x, p.y, this.jelly.get(id));
      if (active || focused) this.drawHalo(p, 0, true, { w, h });

      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      if (focused) {
        ctx.fillStyle = this.palette.fg;
      } else {
        /* Equivalente rectangular de la esfera: luz desde arriba. */
        const gradient = ctx.createLinearGradient(x, y, x, y + h);
        gradient.addColorStop(0, this.palette.box0);
        gradient.addColorStop(0.6, this.palette.box1);
        gradient.addColorStop(1, this.palette.box2);
        ctx.fillStyle = gradient;
      }
      ctx.fill();
      ctx.strokeStyle = active ? this.palette.rimActive : this.palette.rim;
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.stroke();
      node.keys.forEach((k, i) => {
        if (i > 0) {
          ctx.beginPath();
          ctx.moveTo(x + i * cell, y + 3);
          ctx.lineTo(x + i * cell, y + h - 3);
          ctx.strokeStyle = this.palette.divider;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.font = FONT_KEY;
        ctx.fillStyle = focused ? this.palette.cutout : this.palette.onSphere;
        ctx.fillText(k, x + (i + 0.5) * cell, p.y + 0.5);
      });
      if (focused) {
        ctx.beginPath();
        ctx.roundRect(x - 5, y - 5, w + 10, h + 10, 3);
        ctx.strokeStyle = this.palette.fg;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const r = active ? opts.radius + 2 : opts.radius;
    if (record) this.drawn.set(id, { kind: 'disc', x: p.x, y: p.y, r });

    ctx.save();
    applyJelly(ctx, p.x, p.y, this.jelly.get(id));

    if (active || focused) this.drawHalo(p, r, active || focused);

    if (isPivot) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 7, 0, Math.PI * 2);
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = this.palette.fg;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (focused) {
      /* Foco del paso: disco invertido + halo de 1 px (VII.2). */
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = this.palette.fg;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = this.palette.fg;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      drawShadedSphere(ctx, p.x, p.y, r, this.palette, node.mark === 'black');
      if (node.mark === 'red' && this.pattern) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = this.pattern;
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
        ctx.restore();
      }
    }

    if (active) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = this.palette.rimActive;
      ctx.stroke();
    }

    if (node.mark === 'terminal') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 3, 0, Math.PI * 2);
      ctx.strokeStyle = this.palette.fg;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    /* Texto dentro de la esfera: tinta oscura sobre la zona clara; claro sobre negro o tramado. */
    let text: string | null = null;
    if (scene.variant === 'trie') {
      if (frame.view.rootId === id) text = 'ε';
    } else if (scene.showKeys && node.keys.length > 0) {
      text = node.keys[0];
    }
    if (text !== null) {
      ctx.font = r < 11 ? FONT_KEY_SMALL : FONT_KEY;
      if (focused) {
        ctx.fillStyle = this.palette.cutout;
      } else if (node.mark === 'red') {
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = this.palette.cutout;
        ctx.strokeText(text, p.x, p.y + 0.5);
        ctx.fillStyle = this.palette.fg;
      } else {
        ctx.fillStyle = node.mark === 'black' ? this.palette.fg : this.palette.onSphere;
      }
      ctx.fillText(text, p.x, p.y + 0.5);
    }
    ctx.restore();

    /* Anotaciones fuera del disco, sin deformación: rojo (R), altura (h), badge (bf o índice). */
    ctx.font = FONT_SMALL;
    ctx.fillStyle = this.palette.label;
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

  private drawEmptyState(): void {
    const { ctx } = this;
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = this.palette.wash;
    ctx.fillRect(centerX - 44, centerY - 64, 88, 26);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = this.palette.fgSoft;
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.emptyText.title, centerX, centerY - 16);
    ctx.fillStyle = this.palette.fgDim;
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText(this.emptyText.hint, centerX, centerY + 8);
    ctx.restore();
  }
}
