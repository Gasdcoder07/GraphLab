import {
  JELLY_DAMPING,
  JELLY_REST_EPSILON,
  JELLY_STIFFNESS,
  PULSE_RADIUS,
  PULSE_SPEED_PX_PER_MS,
  applyJelly,
  buildDotGridBackground,
  createJelly,
  pointAlongSegments,
  stepJelly,
  type JellyState,
} from './canvasShared';
import { memoLayout } from './memoLayout';
import { DARK_PALETTE, type CanvasPalette } from './canvasPalette';
import { layoutList, type ListGeometry, type Pos } from './lists/layout';
import { addressOf } from './lists/representations';
import type { ListStep, ListView, NodeId } from './lists/types';
import { isDoubly } from './lists/types';

/*
 * Renderer imperativo de LISTA/LAB (DESIGN.md Parte VIII). Comparte con los
 * lienzos de grafos y árboles el fondo con retícula, el halo, la gelatina al
 * arrastrar y el pulso de recorrido. Monocromo: sin color semántico.
 */

export type { Pos };

export interface ListScene {
  view: ListView;
  focus: NodeId[];
  path: NodeId[];
  pointers: ListStep['pointers'];
  changed: ListStep['changed'];
  showIndices: boolean;
  showAddresses: boolean;
  showNulls: boolean;
  /**
   * Nombre con que se muestran `head` y `tail` (PILA/LAB: `top`, `front`, `rear`);
   * `null` oculta la etiqueta. Los punteros siguen llamándose así en la traza.
   */
  aliases?: Partial<Record<'head' | 'tail', string | null>>;
  /** Si es false, el paso se dibuja de inmediato (prefers-reduced-motion o toggle). */
  animate: boolean;
  hoveredId: NodeId | null;
  draggingId: NodeId | null;
  pointer: Pos | null;
  /** false con prefers-reduced-motion: sin pulso ni deformaciones animadas. */
  motion: boolean;
}

const EDGE_WIDTH = 1.5;
const HIGHLIGHT_WIDTH = 2.4;
const DIM_EDGE_ALPHA = 0.24;
const DIM_NODE_ALPHA = 0.4;
const TWEEN_MS = 240;
const MONO = '"JetBrains Mono", ui-monospace, monospace';

interface Frame {
  view: ListView;
}

interface Spring {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

const listGeometry = memoLayout(layoutList);

export class ListRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private scene: ListScene | null = null;
  private current: Frame | null = null;
  private previous: Frame | null = null;
  private tweenStart = 0;
  private tweening = false;
  private background: HTMLCanvasElement | null = null;
  private drawn = new Map<NodeId, Box>();
  private offsets = new Map<NodeId, Spring>();
  private jelly = new Map<NodeId, JellyState>();
  private lastFrameAt = 0;
  private pulseKey = '';
  private pulseStartedAt = 0;
  /** Hay pulso en marcha: el bucle debe seguir. */
  private pulsing = false;

  private palette: CanvasPalette = DARK_PALETTE;
  private texts = { empty: '', emptyHint: '', newPointer: 'nuevo' };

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
    this.background = buildDotGridBackground(width, height, this.palette);
  }

  /** Textos del lienzo en el idioma activo: estado vacío y nombre del puntero `nuevo`. */
  setTexts(texts: { empty: string; emptyHint: string; newPointer: string }): void {
    this.texts = texts;
  }

  /** Cambia la paleta del tema y rehace el fondo cacheado. El llamador redibuja. */
  setPalette(palette: CanvasPalette): void {
    this.palette = palette;
    if (this.width > 0 && this.height > 0) {
      this.background = buildDotGridBackground(this.width, this.height, palette);
    }
  }

  /** Fija la escena. Si cambia la vista y `animate` está activo, se interpola desde el paso anterior. */
  setScene(scene: ListScene, now: number): void {
    if (this.current === null || this.current.view !== scene.view) {
      this.previous = scene.animate && this.current ? this.current : null;
      this.tweenStart = now;
      this.tweening = this.previous !== null;
      this.current = { view: scene.view };
    }
    this.scene = scene;
  }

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
    const geo = listGeometry(this.current.view, this.width, this.height);
    const prevGeo = this.previous ? listGeometry(this.previous.view, this.width, this.height) : null;
    this.updateSprings(this.scene, geo, prevGeo, ease(t), dt);
    this.draw(this.scene, geo, prevGeo, ease(t), now);
    return this.tweening || this.pulsing || this.offsets.size > 0 || this.jelly.size > 0;
  }

  /** Nodo bajo (x, y) según el último cuadro dibujado; los de encima ganan. */
  hitTest(x: number, y: number): NodeId | null {
    const entries = [...this.drawn.entries()];
    for (let i = entries.length - 1; i >= 0; i--) {
      const [id, b] = entries[i];
      if (x >= b.x - b.w / 2 - 4 && x <= b.x + b.w / 2 + 4 && y >= b.y - b.h / 2 - 4 && y <= b.y + b.h / 2 + 4) return id;
    }
    return null;
  }

  /* ---------------------------------------------------------------- posiciones */

  private basePos(id: NodeId, geo: ListGeometry, prevGeo: ListGeometry | null, t: number): Pos {
    const target = geo.positions[id] ?? { x: 0, y: 0 };
    const from = prevGeo?.positions[id];
    if (!from || t >= 1) return target;
    return { x: from.x + (target.x - from.x) * t, y: from.y + (target.y - from.y) * t };
  }

  private displayPos(id: NodeId, geo: ListGeometry, prevGeo: ListGeometry | null, t: number): Pos {
    const base = this.basePos(id, geo, prevGeo, t);
    const offset = this.offsets.get(id);
    return offset ? { x: base.x + offset.x, y: base.y + offset.y } : base;
  }

  /** Arrastre elástico: el nodo sigue al puntero y, al soltarlo, un muelle lo devuelve a su casilla. */
  private updateSprings(scene: ListScene, geo: ListGeometry, prevGeo: ListGeometry | null, t: number, dt: number): void {
    const view = scene.view;
    const dragId = scene.draggingId !== null && geo.positions[scene.draggingId] ? scene.draggingId : null;

    if (dragId !== null && scene.pointer) {
      const base = this.basePos(dragId, geo, prevGeo, t);
      this.offsets.set(dragId, { x: scene.pointer.x - base.x, y: scene.pointer.y - base.y, vx: 0, vy: 0 });
    }

    for (const [id, spring] of this.offsets) {
      if (!view.nodes[id]) {
        this.offsets.delete(id);
        continue;
      }
      if (id === dragId) continue;
      if (!scene.motion) {
        this.offsets.delete(id);
        continue;
      }
      if (dt === 0) continue;
      spring.vx += (-JELLY_STIFFNESS * spring.x - JELLY_DAMPING * spring.vx) * dt;
      spring.vy += (-JELLY_STIFFNESS * spring.y - JELLY_DAMPING * spring.vy) * dt;
      spring.x += spring.vx * dt;
      spring.y += spring.vy * dt;
      if (Math.hypot(spring.x, spring.y) < 0.2 && Math.hypot(spring.vx, spring.vy) < JELLY_REST_EPSILON * 1000) {
        this.offsets.delete(id);
      }
    }

    if (!scene.motion) {
      this.jelly.clear();
      return;
    }
    if (dragId !== null && !this.jelly.has(dragId)) {
      const p = this.displayPos(dragId, geo, prevGeo, t);
      this.jelly.set(dragId, createJelly(p.x, p.y));
    }
    if (dt === 0) return;
    for (const [id, state] of this.jelly) {
      if (!view.nodes[id]) {
        this.jelly.delete(id);
        continue;
      }
      const p = this.displayPos(id, geo, prevGeo, t);
      if (stepJelly(state, id === dragId, p.x, p.y, dt)) this.jelly.delete(id);
    }
  }

  /* ---------------------------------------------------------------- dibujo */

  private draw(scene: ListScene, geo: ListGeometry, prevGeo: ListGeometry | null, t: number, now: number): void {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.background) ctx.drawImage(this.background, 0, 0, this.width, this.height);
    this.drawn.clear();
    this.pulsing = false;

    const view = scene.view;
    const ids = Object.keys(view.nodes).map(Number).filter((id) => geo.positions[id]);
    if (ids.length === 0) {
      this.drawEmptyState(scene.showNulls);
      return;
    }

    const s = geo.scale;
    const doubly = isDoubly(view.variant);
    const pos = (id: NodeId) => this.displayPos(id, geo, prevGeo, t);
    /* Posición de casilla (sin el desplazamiento del arrastre): decide la forma de los punteros,
       así la arista no cambia de curva a recta de golpe cuando el muelle se asienta. */
    const slotPos = (id: NodeId) => this.basePos(id, geo, prevGeo, t);
    const slotOf = new Map<NodeId, number>(view.order.map((id, i) => [id, i]));
    const detachedId = view.detached?.id ?? null;
    const lane = doubly ? geo.boxH * 0.2 : 0;
    const changed = new Set<string>(scene.changed);

    for (const id of ids) {
      const p = pos(id);
      this.drawn.set(id, { x: p.x, y: p.y, w: geo.boxW, h: geo.boxH });
    }

    /* Énfasis: el hover (nodo y sus vecinos) manda sobre la ruta del paso. */
    const hovered = scene.hoveredId !== null && view.nodes[scene.hoveredId] ? scene.hoveredId : null;
    let emphasis: Set<NodeId> | null = null;
    let isEmphasized: (from: NodeId, to: NodeId) => boolean = () => false;
    if (hovered !== null) {
      const set = new Set<NodeId>([hovered]);
      for (const id of ids) {
        const node = view.nodes[id];
        if (id === hovered) {
          if (node.next !== null) set.add(node.next);
          if (node.prev !== null) set.add(node.prev);
        } else if (node.next === hovered || node.prev === hovered) {
          set.add(id);
        }
      }
      emphasis = set;
      isEmphasized = (from, to) => from === hovered || to === hovered;
    } else if (scene.path.length > 0) {
      emphasis = new Set(scene.path);
      const path = scene.path;
      isEmphasized = (from, to) => {
        const i = path.indexOf(from);
        return i >= 0 && path[i + 1] === to;
      };
    }

    const left = (p: Pos) => p.x - geo.boxW / 2;
    const right = (p: Pos) => p.x + geo.boxW / 2;
    const nextFrom = (p: Pos): Pos => ({ x: right(p) - geo.ptrCell / 2, y: p.y - lane });
    const nextTo = (p: Pos): Pos => ({ x: left(p), y: p.y - lane });
    const prevFrom = (p: Pos): Pos => ({ x: left(p) + geo.ptrCell / 2, y: p.y + lane });
    const prevTo = (p: Pos): Pos => ({ x: right(p), y: p.y + lane });

    /* Pulso: ruta del paso o, sin ella, la cadena desde el nodo bajo el cursor (o head). */
    let pulse: { from: NodeId; to: NodeId; x: number; y: number } | null = null;
    if (scene.motion) {
      let pairs: [NodeId, NodeId][] = [];
      if (scene.path.length > 1) {
        for (let i = 1; i < scene.path.length; i++) pairs.push([scene.path[i - 1], scene.path[i]]);
      } else {
        const start = hovered !== null && slotOf.has(hovered) ? (slotOf.get(hovered) as number) : 0;
        for (let i = start + 1; i < view.order.length; i++) pairs.push([view.order[i - 1], view.order[i]]);
      }
      pairs = pairs.filter(([a, b]) => geo.positions[a] && geo.positions[b] && Math.abs(slotPos(a).y - slotPos(b).y) < 1);
      const key = pairs.map(([a, b]) => `${a}>${b}`).join('|');
      if (key !== this.pulseKey) {
        this.pulseKey = key;
        this.pulseStartedAt = now;
      }
      const segments = pairs.map(([a, b]) => {
        const from = nextFrom(pos(a));
        const to = nextTo(pos(b));
        return { ax: from.x, ay: from.y, bx: to.x, by: to.y };
      });
      this.pulsing = segments.length > 0;
      const at = pointAlongSegments(segments, (now - this.pulseStartedAt) * PULSE_SPEED_PX_PER_MS);
      if (at) pulse = { from: pairs[at.index][0], to: pairs[at.index][1], x: at.x, y: at.y };
    }

    /* Punteros: debajo de los nodos. */
    const appearOf = (id: NodeId) => (prevGeo && !prevGeo.positions[id] ? t : 1);
    for (const id of ids) {
      const node = view.nodes[id];
      const p = pos(id);
      const appear = appearOf(id);
      const links: ['next' | 'prev', NodeId | null][] = doubly ? [['next', node.next], ['prev', node.prev]] : [['next', node.next]];
      for (const [kind, target] of links) {
        const isChanged = changed.has(`${id}:${kind}`);
        if (target === null || !geo.positions[target]) {
          if (scene.showNulls && target === null) {
            this.drawNullStub(kind === 'next' ? nextFrom(p) : prevFrom(p), kind === 'next' ? 1 : -1, s, {
              alpha: appear * (emphasis !== null && !emphasis.has(id) ? DIM_EDGE_ALPHA : 0.8),
              highlighted: isChanged,
            });
          }
          continue;
        }
        const q = pos(target);
        const from = kind === 'next' ? nextFrom(p) : prevFrom(p);
        const to = kind === 'next' ? nextTo(q) : prevTo(q);
        const si = slotOf.get(id);
        const ti = slotOf.get(target);
        const adjacent =
          si !== undefined && ti !== undefined && ti === si + (kind === 'next' ? 1 : -1) && Math.abs(slotPos(id).y - slotPos(target).y) < 1;
        const involvesDetached = id === detachedId || target === detachedId;
        const pulsing = pulse !== null && kind === 'next' && pulse.from === id && pulse.to === target;
        const strong = isChanged || pulsing || (kind === 'next' && isEmphasized(id, target)) || (hovered !== null && isEmphasized(id, target));
        const dimmed = (emphasis !== null || changed.size > 0) && !strong;
        this.drawArrow(from, to, kind, adjacent || involvesDetached ? 'straight' : 'curve', s, {
          alpha: appearOf(target) * appear * (dimmed ? (emphasis !== null ? DIM_EDGE_ALPHA : 0.5) : 1),
          highlighted: strong,
          weight: isChanged ? HIGHLIGHT_WIDTH : strong ? 2 : EDGE_WIDTH,
        });
      }
    }

    if (pulse) {
      ctx.save();
      ctx.fillStyle = this.palette.fgStrong;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, PULSE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* Nodos: el arrastrado y el de hover van al final, por encima. */
    const order = [...ids].sort(
      (a, b) => Number(a === scene.draggingId || a === hovered) - Number(b === scene.draggingId || b === hovered),
    );
    for (const id of order) {
      const dimmed = emphasis !== null && !emphasis.has(id);
      this.drawNode(scene, geo, id, pos(id), {
        alpha: appearOf(id) * (dimmed ? DIM_NODE_ALPHA : 1),
        index: slotOf.get(id) ?? null,
        detached: id === detachedId,
        hovered: id === hovered,
        dragging: id === scene.draggingId,
      });
    }

    /* Nodos que salen (estaban en el paso anterior): se desvanecen. */
    if (prevGeo && this.previous && t < 1) {
      for (const key of Object.keys(this.previous.view.nodes)) {
        const id = Number(key);
        if (view.nodes[id] || !prevGeo.positions[id]) continue;
        this.drawGhost(this.previous.view, geo, id, prevGeo.positions[id], 1 - t);
      }
    }
  }

  private drawArrow(
    from: Pos,
    to: Pos,
    kind: 'next' | 'prev',
    shape: 'straight' | 'curve',
    s: number,
    opts: { alpha: number; highlighted: boolean; weight: number },
  ): void {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = opts.alpha;
    ctx.strokeStyle = opts.highlighted ? this.palette.fgStrong : this.palette.edge;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = opts.weight;

    /* Origen del puntero: punto en la celda. */
    ctx.beginPath();
    ctx.arc(from.x, from.y, 2.2 * Math.max(0.7, s), 0, Math.PI * 2);
    ctx.fillStyle = this.palette.onSphere;
    ctx.fill();
    ctx.fillStyle = ctx.strokeStyle;

    let tangent: Pos;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    if (shape === 'straight') {
      ctx.lineTo(to.x, to.y);
      tangent = { x: to.x - from.x, y: to.y - from.y };
    } else {
      /* Curva: next por debajo de la fila, prev por encima. */
      const dir = kind === 'next' ? 1 : -1;
      const drop = dir * 62 * s;
      const reach = 38 * s;
      const c1 = { x: from.x + dir * reach, y: from.y + drop };
      const c2 = { x: to.x - dir * reach, y: to.y + drop };
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, to.x, to.y);
      tangent = { x: to.x - c2.x, y: to.y - c2.y };
    }
    ctx.stroke();

    const length = Math.hypot(tangent.x, tangent.y) || 1;
    const ux = tangent.x / length;
    const uy = tangent.y / length;
    const head = 7 * Math.max(0.7, s);
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - ux * head - uy * head * 0.5, to.y - uy * head + ux * head * 0.5);
    ctx.lineTo(to.x - ux * head + uy * head * 0.5, to.y - uy * head - ux * head * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Puntero nulo explícito (toggle `Nulos`): tramo corto hasta un cuadrado hueco. */
  private drawNullStub(from: Pos, dir: 1 | -1, s: number, opts: { alpha: number; highlighted: boolean }): void {
    const { ctx } = this;
    const length = 20 * Math.max(0.7, s);
    const end = { x: from.x + dir * length, y: from.y };
    ctx.save();
    ctx.globalAlpha = opts.alpha;
    ctx.strokeStyle = opts.highlighted ? this.palette.fgStrong : this.palette.edge;
    ctx.lineWidth = opts.highlighted ? HIGHLIGHT_WIDTH : 1;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = this.palette.fg;
    ctx.strokeRect(end.x + (dir > 0 ? 0 : -6), end.y - 3, 6, 6);
    ctx.restore();
  }

  private drawHalo(p: Pos, w: number, h: number, strong: boolean): void {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha *= strong ? 0.32 : 0.16;
    ctx.fillStyle = this.palette.halo;
    ctx.beginPath();
    ctx.roundRect(p.x - w / 2 - 10, p.y - h / 2 - 10, w + 20, h + 20, 12);
    ctx.fill();
    ctx.restore();
  }

  /** Caja del nodo: celdas `[prev | valor | next]` (dobles) o `[valor | next]`. */
  private drawBox(view: ListView, geo: ListGeometry, id: NodeId, p: Pos, focused: boolean, active: boolean): void {
    const { ctx } = this;
    const node = view.nodes[id];
    const doubly = isDoubly(view.variant);
    const w = geo.boxW;
    const h = geo.boxH;
    const x = p.x - w / 2;
    const y = p.y - h / 2;
    const s = geo.scale;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 3);
    if (focused) {
      ctx.fillStyle = this.palette.fg;
    } else {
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

    const dataX = doubly ? x + geo.ptrCell : x;
    const nextX = dataX + geo.dataCell;
    const dividers = doubly ? [dataX, nextX] : [nextX];
    ctx.strokeStyle = this.palette.divider;
    ctx.lineWidth = 1;
    for (const dx of dividers) {
      ctx.beginPath();
      ctx.moveTo(dx, y + 3);
      ctx.lineTo(dx, y + h - 3);
      ctx.stroke();
    }

    /* Puntero nulo dentro de la celda: barra diagonal (notación de libro). */
    const slash = (cx: number) => {
      ctx.beginPath();
      ctx.moveTo(cx + 3, y + h - 4);
      ctx.lineTo(cx + geo.ptrCell - 3, y + 4);
      ctx.strokeStyle = this.palette.dividerStrong;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };
    if (node.next === null) slash(nextX);
    if (doubly && node.prev === null) slash(x);

    ctx.font = `700 ${Math.max(9, Math.round(12 * s))}px ${MONO}`;
    ctx.fillStyle = focused ? this.palette.cutout : this.palette.onSphere;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(node.value), dataX + geo.dataCell / 2, p.y + 0.5);
  }

  private drawNode(
    scene: ListScene,
    geo: ListGeometry,
    id: NodeId,
    p: Pos,
    opts: { alpha: number; index: number | null; detached: boolean; hovered: boolean; dragging: boolean },
  ): void {
    const { ctx } = this;
    const view = scene.view;
    const s = geo.scale;
    const focused = scene.focus.includes(id);
    const active = opts.hovered || opts.dragging;
    ctx.save();
    ctx.globalAlpha = opts.alpha;

    ctx.save();
    applyJelly(ctx, p.x, p.y, this.jelly.get(id));
    if (active || focused) this.drawHalo(p, geo.boxW, geo.boxH, true);
    this.drawBox(view, geo, id, p, focused, active);
    if (opts.detached) {
      /* Nodo suelto: contorno discontinuo exterior. */
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = this.palette.fg;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(p.x - geo.boxW / 2 - 4, p.y - geo.boxH / 2 - 4, geo.boxW + 8, geo.boxH + 8, 3);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    /* Etiquetas de puntero sobre el nodo: head/tail y los auxiliares del paso. */
    const structural: string[] = [];
    if (view.head === id) structural.push('head');
    if (view.tail === id) structural.push('tail');
    const auxiliary = (Object.entries(scene.pointers) as [string, NodeId | null][])
      .filter(([, target]) => target === id)
      .map(([name]) => (name === 'nuevo' ? this.texts.newPointer : name));
    const shown = structural.flatMap((tag) => {
      const alias = scene.aliases?.[tag as 'head' | 'tail'];
      return alias === null ? [] : [alias ?? tag];
    });
    const tags = [...shown, ...auxiliary];
    if (tags.length > 0) {
      const changedTag = structural.some((tag) => scene.changed.includes(tag as 'head' | 'tail'));
      this.drawTag(tags.join(' · '), { x: p.x, y: p.y - geo.boxH / 2 - 15 * Math.max(0.75, s) }, p.y - geo.boxH / 2, s, {
        inverted: auxiliary.length > 0,
        strong: changedTag,
      });
    }

    /* Índice y dirección bajo el nodo. */
    const below: string[] = [];
    if (scene.showIndices && opts.index !== null) below.push(`[${opts.index}]`);
    if (scene.showAddresses) below.push(addressOf(id));
    if (below.length > 0) {
      ctx.font = `500 ${Math.max(8, Math.round(10 * s))}px ${MONO}`;
      ctx.fillStyle = this.palette.label;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(below.join(' '), p.x, p.y + geo.boxH / 2 + 12 * Math.max(0.75, s));
    }
    ctx.restore();
  }

  private drawTag(text: string, at: Pos, boxTop: number, s: number, opts: { inverted: boolean; strong: boolean }): void {
    const { ctx } = this;
    const size = Math.max(8, Math.round(10 * s));
    ctx.font = `600 ${size}px ${MONO}`;
    const w = ctx.measureText(text).width + 12;
    const h = size + 7;
    ctx.save();
    ctx.strokeStyle = opts.strong ? this.palette.fgStrong : this.palette.edgeFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(at.x, at.y + h / 2);
    ctx.lineTo(at.x, boxTop);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(at.x - w / 2, at.y - h / 2, w, h, h / 2);
    ctx.fillStyle = opts.inverted ? this.palette.fg : this.palette.cutout;
    ctx.fill();
    ctx.lineWidth = opts.strong ? 1.5 : 1;
    ctx.stroke();
    ctx.fillStyle = opts.inverted ? this.palette.cutout : this.palette.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, at.x, at.y + 0.5);
    ctx.restore();
  }

  private drawGhost(view: ListView, geo: ListGeometry, id: NodeId, p: Pos, alpha: number): void {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = alpha;
    this.drawBox(view, geo, id, p, false, false);
    ctx.restore();
  }

  private drawEmptyState(showNulls: boolean): void {
    const { ctx } = this;
    const cx = this.width / 2;
    const cy = this.height / 2;
    ctx.save();
    ctx.fillStyle = this.palette.fgSoft;
    ctx.font = `700 14px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.texts.empty, cx, cy - 16);
    ctx.fillStyle = this.palette.fgDim;
    ctx.font = `400 10px ${MONO}`;
    ctx.fillText(showNulls ? 'HEAD = TAIL = NULL' : this.texts.emptyHint, cx, cy + 8);
    if (showNulls) ctx.fillText(this.texts.emptyHint, cx, cy + 26);
    ctx.restore();
  }
}
