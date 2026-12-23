import type { GraphAnalysis } from './analysis';
import type { GraphEdge, GraphMode, GraphNode } from '../types';
import { buildTraversal, computeDepths } from './traversal';
import { vertexKey } from './analysis';
import type { SearchKind, SearchStep } from './graphSearch';
import {
  PULSE_RADIUS,
  PULSE_SPEED_PX_PER_MS,
  applyJelly,
  buildDotGridBackground,
  createJelly,
  drawShadedSphere,
  roundRect,
  stepJelly,
  type JellyState,
} from './canvasShared';
import { DARK_PALETTE, type CanvasPalette } from './canvasPalette';

const NODE_RADIUS = 20;
const NODE_HOVER_RADIUS = 22;
const NODE_HIT_RADIUS = 26;
const EDGE_CURVE_STEP = 34;
const DEGREE_GAP = 6;
const EDGE_WIDTH = 1.5;
const HIGHLIGHT_WIDTH = 2.4;
const MIN_EDGE_WIDTH = 0.6;
const MAX_EDGE_ALPHA = 0.16;

export interface Scene {
  nodes: GraphNode[];
  edges: GraphEdge[];
  directed: boolean;
  showDegrees: boolean;
  mode: GraphMode;
  complementActive: boolean;
  showBipartition: boolean;
  hoveredNodeId: number | null;
  hoveredEdgeId: number | null;
  edgeSource: number | null;
  pointer: { x: number; y: number } | null;
  analysis: GraphAnalysis;
  /** Vértice que se está arrastrando (recibe el feedback gelatinoso). */
  draggingId: number | null;
  /** false con prefers-reduced-motion: sin deformaciones animadas. */
  motion: boolean;
  /**
   * Paso del recorrido BFS/DFS mostrado (DESIGN.md VI.11). Mientras hay uno,
   * sustituye al pulso, a la atenuación por profundidad, a los anillos de
   * grado impar / V₂ y a los badges de grado.
   */
  search: { kind: SearchKind; step: SearchStep } | null;
}

const SEARCH_UNSEEN_ALPHA = 0.32;
const SEARCH_EDGE_ALPHA = 0.28;

interface EdgeGeometry {
  edge: GraphEdge;
  uNode: GraphNode;
  vNode: GraphNode;
  loop: boolean;
  loopRadius: number;
  loopOffsetY: number;
  control: { x: number; y: number } | null;
  start: { x: number; y: number };
  end: { x: number; y: number };
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  color: string,
): void {
  const headLength = 10;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(
    x - headLength * Math.cos(angle - Math.PI / 6),
    y - headLength * Math.sin(angle - Math.PI / 6),
  );
  ctx.lineTo(
    x - headLength * Math.cos(angle + Math.PI / 6),
    y - headLength * Math.sin(angle + Math.PI / 6),
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function distanceToSegment(
  x: number,
  y: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(x - x1, y - y1);
  let t = ((x - x1) * dx + (y - y1) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy));
}

function distanceToQuadratic(
  x: number,
  y: number,
  start: { x: number; y: number },
  control: { x: number; y: number },
  end: { x: number; y: number },
): number {
  let best = Number.POSITIVE_INFINITY;
  let previous = start;
  for (let step = 1; step <= 24; step++) {
    const t = step / 24;
    const mt = 1 - t;
    const px = mt * mt * start.x + 2 * mt * t * control.x + t * t * end.x;
    const py = mt * mt * start.y + 2 * mt * t * control.y + t * t * end.y;
    best = Math.min(
      best,
      distanceToSegment(x, y, previous.x, previous.y, px, py),
    );
    previous = { x: px, y: py };
  }
  return best;
}

function edgeEndpoints(
  uNode: GraphNode,
  vNode: GraphNode,
): { start: { x: number; y: number }; end: { x: number; y: number } } {
  const dx = vNode.x - uNode.x;
  const dy = vNode.y - uNode.y;
  const length = Math.hypot(dx, dy) || 1;
  const unitX = dx / length;
  const unitY = dy / length;
  return {
    start: { x: uNode.x + unitX * NODE_RADIUS, y: uNode.y + unitY * NODE_RADIUS },
    end: { x: vNode.x - unitX * NODE_RADIUS, y: vNode.y - unitY * NODE_RADIUS },
  };
}

function pathLength(geometry: EdgeGeometry): number {
  if (geometry.loop) return Math.PI * 2 * geometry.loopRadius;
  if (!geometry.control) {
    return Math.hypot(geometry.end.x - geometry.start.x, geometry.end.y - geometry.start.y);
  }
  let length = 0;
  let previous = geometry.start;
  for (let step = 1; step <= 24; step += 1) {
    const t = step / 24;
    const mt = 1 - t;
    const point = {
      x: mt * mt * geometry.start.x + 2 * mt * t * geometry.control.x + t * t * geometry.end.x,
      y: mt * mt * geometry.start.y + 2 * mt * t * geometry.control.y + t * t * geometry.end.y,
    };
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    previous = point;
  }
  return length;
}

function buildEdgeGeometries(
  nodes: GraphNode[],
  edges: GraphEdge[],
): EdgeGeometry[] {
  const nodeMap = new Map<number, GraphNode>();
  nodes.forEach((node) => nodeMap.set(node.id, node));

  const groups = new Map<string, GraphEdge[]>();
  edges.forEach((edge) => {
    const key =
      edge.u === edge.v
        ? `loop-${edge.u}`
        : `${Math.min(edge.u, edge.v)}-${Math.max(edge.u, edge.v)}`;
    const group = groups.get(key);
    if (group) group.push(edge);
    else groups.set(key, [edge]);
  });

  const geometries: EdgeGeometry[] = [];

  groups.forEach((group) => {
    group.forEach((edge, index) => {
      const uNode = nodeMap.get(edge.u);
      const vNode = nodeMap.get(edge.v);
      if (!uNode || !vNode) return;

      if (uNode.id === vNode.id) {
        geometries.push({
          edge,
          uNode,
          vNode,
          loop: true,
          loopRadius: 18 + index * 7,
          loopOffsetY: -24 - index * 5,
          control: null,
          start: { x: uNode.x, y: uNode.y },
          end: { x: uNode.x, y: uNode.y },
        });
        return;
      }

      const total = group.length;
      const curveOffset =
        total === 1 ? 0 : (index - (total - 1) / 2) * EDGE_CURVE_STEP;
      const midX = (uNode.x + vNode.x) / 2;
      const midY = (uNode.y + vNode.y) / 2;
      const dx = vNode.x - uNode.x;
      const dy = vNode.y - uNode.y;
      const length = Math.hypot(dx, dy) || 1;
      const normalX = -dy / length;
      const normalY = dx / length;

      const { start, end } = edgeEndpoints(uNode, vNode);

      geometries.push({
        edge,
        uNode,
        vNode,
        loop: false,
        loopRadius: 0,
        loopOffsetY: 0,
        control:
          curveOffset === 0
            ? null
            : {
                x: midX + normalX * curveOffset,
                y: midY + normalY * curveOffset,
              },
        start,
        end,
      });
    });
  });

  return geometries;
}

export class GraphRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private background: HTMLCanvasElement | null = null;
  private geometries: EdgeGeometry[] = [];
  private geometryById = new Map<number, EdgeGeometry>();
  private nodes: GraphNode[] = [];
  private edges: GraphEdge[] = [];
  private vertexKey = '';
  private depths: Map<number, number> | null = null;
  private traversal: { directed: boolean; rootId: number | null; order: GraphEdge[]; key: string } | null = null;
  private pulsePath: { segments: Array<{ geometry: EdgeGeometry; length: number }>; total: number } | null = null;
  /** Hay pulso en marcha: el bucle debe seguir. */
  private pulsing = false;
  private pulseKey = '';
  private pulseStartedAt = 0;
  private jelly = new Map<number, JellyState>();
  private lastFrameAt = 0;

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
    this.background = buildDotGridBackground(this.width, this.height, this.palette);
  }

  /** Textos del estado vacío en el idioma activo. */
  setEmptyText(title: string, hint: string): void {
    this.emptyText = { title, hint };
  }

  /** Cambia la paleta del tema y rehace el fondo cacheado. El llamador redibuja. */
  setPalette(palette: CanvasPalette): void {
    this.palette = palette;
    if (this.width > 0 && this.height > 0) {
      this.background = buildDotGridBackground(this.width, this.height, palette);
    }
  }

  /** Dibuja la escena. Devuelve true mientras quede movimiento (pulso o gelatina). */
  draw(scene: Scene): boolean {
    if (this.width <= 0 || this.height <= 0) return false;
    const { ctx } = this;

    ctx.clearRect(0, 0, this.width, this.height);
    if (this.background) {
      ctx.drawImage(this.background, 0, 0, this.width, this.height);
    }

    this.updateCaches(scene);
    this.pulsing = false;
    this.updateJelly(scene);
    this.drawEdges(scene);
    this.drawEdgeGuide(scene);
    this.drawNodes(scene);

    if (scene.nodes.length === 0) {
      this.drawEmptyState();
    }
    return scene.motion && (this.pulsing || this.jelly.size > 0);
  }

  /**
   * Rehace solo lo que invalida cada cambio: mover un vértice cambia la
   * geometría; las profundidades y el recorrido dependen de la topología.
   */
  private updateCaches(scene: Scene): void {
    const sameNodes = this.nodes === scene.nodes;
    const sameEdges = this.edges === scene.edges;
    if (sameNodes && sameEdges) return;
    const key = sameNodes ? this.vertexKey : vertexKey(scene.nodes);
    if (!sameEdges || key !== this.vertexKey || !this.depths) {
      this.depths = computeDepths(scene.nodes, scene.edges);
      this.traversal = null;
    }
    this.vertexKey = key;
    this.nodes = scene.nodes;
    this.edges = scene.edges;
    this.geometries = buildEdgeGeometries(scene.nodes, scene.edges);
    this.geometryById = new Map(this.geometries.map((geometry) => [geometry.edge.id, geometry]));
    this.pulsePath = null;
  }

  /** Recorrido del pulso desde `rootId`, recordado mientras no cambien topología, dirección ni raíz. */
  private resolveTraversal(scene: Scene, rootId: number | null): GraphEdge[] {
    if (!this.traversal || this.traversal.directed !== scene.directed || this.traversal.rootId !== rootId) {
      const order = buildTraversal(scene.nodes, scene.edges, scene.directed, rootId);
      this.traversal = { directed: scene.directed, rootId, order, key: order.map((edge) => edge.id).join('|') };
      this.pulsePath = null;
    }
    return this.traversal.order;
  }

  hitTestNode(x: number, y: number): GraphNode | null {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i];
      if (Math.hypot(node.x - x, node.y - y) <= NODE_HIT_RADIUS) {
        return node;
      }
    }
    return null;
  }

  hitTestEdge(x: number, y: number): GraphEdge | null {
    for (let i = this.geometries.length - 1; i >= 0; i--) {
      const geometry = this.geometries[i];
      if (geometry.loop) {
        const centerX = geometry.uNode.x;
        const centerY = geometry.uNode.y + geometry.loopOffsetY;
        const distance = Math.hypot(x - centerX, y - centerY);
        if (Math.abs(distance - geometry.loopRadius) <= 11) {
          return geometry.edge;
        }
        continue;
      }

      const distance = geometry.control
        ? distanceToQuadratic(x, y, geometry.start, geometry.control, geometry.end)
        : distanceToSegment(
            x,
            y,
            geometry.start.x,
            geometry.start.y,
            geometry.end.x,
            geometry.end.y,
          );
      if (distance <= 9) return geometry.edge;
    }
    return null;
  }

  private drawEdges(scene: Scene): void {
    const { ctx } = this;
    const hoveredNodeId = scene.hoveredNodeId;
    if (scene.search) {
      this.drawSearchEdges(scene, scene.search.step);
      return;
    }
    const depths = this.depths ?? new Map<number, number>();
    const traversalRootId = this.resolveTraversalRoot(scene);
    const traversal = this.resolveTraversal(scene, traversalRootId);
    const pulse = this.resolvePulse(traversal);

    this.geometries.forEach((geometry) => {
      const incident =
        hoveredNodeId !== null &&
        (geometry.uNode.id === hoveredNodeId ||
          geometry.vNode.id === hoveredNodeId);
      const highlighted =
        incident || scene.hoveredEdgeId === geometry.edge.id;
      const dimmed =
        hoveredNodeId !== null &&
        !incident &&
        scene.hoveredEdgeId !== geometry.edge.id;
      const isPulse = pulse !== null && pulse.edgeId === geometry.edge.id;

      const level = geometry.loop
        ? depths.get(geometry.uNode.id) ?? 0
        : Math.max(
            depths.get(geometry.uNode.id) ?? 0,
            depths.get(geometry.vNode.id) ?? 0,
          );
      const lineWidth =
        highlighted || isPulse
          ? HIGHLIGHT_WIDTH
          : Math.max(MIN_EDGE_WIDTH, EDGE_WIDTH - level * 0.1);
      const alpha =
        highlighted || isPulse
          ? 1
          : dimmed
            ? 0.24
            : Math.max(MAX_EDGE_ALPHA, 1 - level * 0.14);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = (highlighted || isPulse)
        ? this.palette.fgStrong
        : this.palette.edge;
      ctx.lineWidth = lineWidth;
      ctx.setLineDash(scene.complementActive ? [5, 5] : []);

      if (geometry.loop) {
        const centerX = geometry.uNode.x;
        const centerY = geometry.uNode.y + geometry.loopOffsetY;
        ctx.beginPath();
        ctx.arc(
          centerX,
          centerY,
          geometry.loopRadius,
          0,
          Math.PI * 2,
        );
        ctx.stroke();

        if (scene.directed) {
          drawArrowHead(
            ctx,
            centerX + geometry.loopRadius - 2,
            centerY,
            Math.PI / 2,
            (highlighted || isPulse) ? this.palette.fgStrong : this.palette.edge,
          );
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(geometry.start.x, geometry.start.y);
        if (geometry.control) {
          ctx.quadraticCurveTo(
            geometry.control.x,
            geometry.control.y,
            geometry.end.x,
            geometry.end.y,
          );
        } else {
          ctx.lineTo(geometry.end.x, geometry.end.y);
        }
        ctx.stroke();

        if (scene.directed) {
          const angle = geometry.control
            ? Math.atan2(
                geometry.vNode.y - geometry.control.y,
                geometry.vNode.x - geometry.control.x,
              )
            : Math.atan2(
                geometry.vNode.y - geometry.uNode.y,
                geometry.vNode.x - geometry.uNode.x,
              );
          drawArrowHead(
            ctx,
            geometry.vNode.x - NODE_RADIUS * Math.cos(angle),
            geometry.vNode.y - NODE_RADIUS * Math.sin(angle),
            angle,
            (highlighted || isPulse) ? this.palette.fgStrong : this.palette.edge,
          );
        }
      }

      ctx.restore();
    });

    this.drawPulseDot(pulse);
  }

  /**
   * Aristas durante un recorrido: las del árbol, plenas y gruesas; la que se
   * examina, gruesa con un punto en su centro; el resto, tenues.
   */
  private drawSearchEdges(scene: Scene, step: SearchStep): void {
    const { ctx } = this;
    const tree = new Set(step.treeEdges);
    this.geometries.forEach((geometry) => {
      const id = geometry.edge.id;
      const strong = tree.has(id) || step.edge === id;
      const color = strong ? this.palette.fgStrong : this.palette.edge;
      ctx.save();
      ctx.globalAlpha = strong ? 1 : SEARCH_EDGE_ALPHA;
      ctx.strokeStyle = color;
      ctx.lineWidth = strong ? HIGHLIGHT_WIDTH : EDGE_WIDTH;
      this.strokeGeometry(geometry, scene.directed, color);
      ctx.restore();
    });

    const examined = step.edge !== null ? this.geometries.find((g) => g.edge.id === step.edge) : undefined;
    if (examined && !examined.loop) {
      const t = 0.5;
      const mt = 1 - t;
      const point = examined.control
        ? {
            x: mt * mt * examined.start.x + 2 * mt * t * examined.control.x + t * t * examined.end.x,
            y: mt * mt * examined.start.y + 2 * mt * t * examined.control.y + t * t * examined.end.y,
          }
        : { x: (examined.start.x + examined.end.x) / 2, y: (examined.start.y + examined.end.y) / 2 };
      this.drawPulseDot({ edgeId: examined.edge.id, ...point });
    }
  }

  /** Traza una arista (bucle, recta o curva) y su punta de flecha si el grafo es dirigido. */
  private strokeGeometry(geometry: EdgeGeometry, directed: boolean, color: string): void {
    const { ctx } = this;
    if (geometry.loop) {
      const centerX = geometry.uNode.x;
      const centerY = geometry.uNode.y + geometry.loopOffsetY;
      ctx.beginPath();
      ctx.arc(centerX, centerY, geometry.loopRadius, 0, Math.PI * 2);
      ctx.stroke();
      if (directed) drawArrowHead(ctx, centerX + geometry.loopRadius - 2, centerY, Math.PI / 2, color);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(geometry.start.x, geometry.start.y);
    if (geometry.control) {
      ctx.quadraticCurveTo(geometry.control.x, geometry.control.y, geometry.end.x, geometry.end.y);
    } else {
      ctx.lineTo(geometry.end.x, geometry.end.y);
    }
    ctx.stroke();
    if (directed) {
      const from = geometry.control ?? geometry.uNode;
      const angle = Math.atan2(geometry.vNode.y - from.y, geometry.vNode.x - from.x);
      drawArrowHead(
        ctx,
        geometry.vNode.x - NODE_RADIUS * Math.cos(angle),
        geometry.vNode.y - NODE_RADIUS * Math.sin(angle),
        angle,
        color,
      );
    }
  }

  private drawPulseDot(pulse: {
    edgeId: number;
    x: number;
    y: number;
  } | null): void {
    if (!pulse) return;
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.palette.fgStrong;
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, PULSE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private resolveTraversalRoot(scene: Scene): number | null {
    if (scene.hoveredNodeId !== null) return scene.hoveredNodeId;
    let rootId: number | null = null;
    for (const node of scene.nodes) {
      if (rootId === null || node.id < rootId) rootId = node.id;
    }
    return rootId;
  }

  private buildPulsePath(traversal: GraphEdge[]): NonNullable<GraphRenderer['pulsePath']> {
    const segments: Array<{ geometry: EdgeGeometry; length: number }> = [];
    let total = 0;
    for (const edge of traversal) {
      const geometry = this.geometryById.get(edge.id);
      if (!geometry) continue;
      const length = pathLength(geometry);
      if (length <= 0) continue;
      segments.push({ geometry, length });
      total += length;
    }
    return { segments, total };
  }

  private resolvePulse(
    traversal: GraphEdge[],
  ): { edgeId: number; x: number; y: number } | null {
    if (this.geometries.length === 0 || traversal.length === 0) return null;

    this.pulsePath ??= this.buildPulsePath(traversal);
    const { segments, total: totalLength } = this.pulsePath;
    if (segments.length === 0 || totalLength <= 0) return null;
    this.pulsing = true;

    const elapsed = performance.now() - this.pulseStartedAt;
    const key = this.traversal?.key ?? '';
    if (key !== this.pulseKey) {
      this.pulseKey = key;
      this.pulseStartedAt = performance.now();
    }

    let traveled = (elapsed * PULSE_SPEED_PX_PER_MS) % totalLength;
    let current: { geometry: EdgeGeometry; length: number } | null = null;
    let localT = 0;
    for (const segment of segments) {
      if (traveled < segment.length) {
        current = segment;
        localT = traveled / segment.length;
        break;
      }
      traveled -= segment.length;
    }
    if (!current) return null;

    const geometry = current.geometry;
    let x: number;
    let y: number;
    if (geometry.loop) {
      const centerX = geometry.uNode.x;
      const centerY = geometry.uNode.y + geometry.loopOffsetY;
      const angle = localT * Math.PI * 2;
      x = centerX + geometry.loopRadius * Math.cos(angle);
      y = centerY + geometry.loopRadius * Math.sin(angle);
    } else {
      x = geometry.start.x + (geometry.end.x - geometry.start.x) * localT;
      y = geometry.start.y + (geometry.end.y - geometry.start.y) * localT;
    }

    return { edgeId: geometry.edge.id, x, y };
  }

  private drawEdgeGuide(scene: Scene): void {
    if (
      scene.mode !== 'addEdge' ||
      scene.edgeSource === null ||
      !scene.pointer
    ) {
      return;
    }
    const source = scene.nodes.find((node) => node.id === scene.edgeSource);
    if (!source) return;

    const { ctx } = this;
    const dx = scene.pointer.x - source.x;
    const dy = scene.pointer.y - source.y;
    const guideLength = Math.hypot(dx, dy) || 1;
    const guideUnitX = dx / guideLength;
    const guideUnitY = dy / guideLength;
    const guideStart = {
      x: source.x + guideUnitX * NODE_RADIUS,
      y: source.y + guideUnitY * NODE_RADIUS,
    };

    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = this.palette.fgStrong;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(guideStart.x, guideStart.y);
    ctx.lineTo(scene.pointer.x, scene.pointer.y);
    ctx.stroke();

    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(source.x, source.y, NODE_RADIUS + 7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = this.palette.fgStrong;
    ctx.beginPath();
    ctx.arc(scene.pointer.x, scene.pointer.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Integra los muelles de cada vértice manipulado (Euler semi-implícito). */
  private updateJelly(scene: Scene): void {
    const now = performance.now();
    const dt = Math.min(1 / 30, Math.max(0, (now - this.lastFrameAt) / 1000));
    this.lastFrameAt = now;

    if (!scene.motion) {
      this.jelly.clear();
      return;
    }

    if (
      scene.draggingId !== null &&
      !this.jelly.has(scene.draggingId)
    ) {
      const node = scene.nodes.find((item) => item.id === scene.draggingId);
      if (node) this.jelly.set(node.id, createJelly(node.x, node.y));
    }

    if (dt === 0) return;

    for (const [id, state] of this.jelly) {
      const node = scene.nodes.find((item) => item.id === id);
      if (!node) {
        this.jelly.delete(id);
        continue;
      }
      const atRest = stepJelly(state, scene.draggingId === id, node.x, node.y, dt);
      if (atRest) this.jelly.delete(id);
    }
  }

  private drawNodes(scene: Scene): void {
    const { ctx } = this;
    const hoveredNodeId = scene.hoveredNodeId;
    const neighborIds = new Set<number>();
    if (hoveredNodeId !== null) {
      scene.edges.forEach((edge) => {
        if (edge.u === hoveredNodeId) neighborIds.add(edge.v);
        if (edge.v === hoveredNodeId) neighborIds.add(edge.u);
      });
    }

    const search = scene.search?.step ?? null;
    const searchKind = scene.search?.kind ?? 'bfs';
    const discovered = new Set(search?.discovered ?? []);
    const frontier = new Set(search?.frontier ?? []);
    const finished = new Set(search?.finished ?? []);

    scene.nodes.forEach((node, index) => {
      const degree = scene.analysis.deg[index] ?? 0;
      const isHovered = hoveredNodeId === node.id;
      const isNeighbor = neighborIds.has(node.id);
      const isSource = scene.edgeSource === node.id;
      const isCurrent = search !== null && search.current === node.id;
      /* Durante un recorrido, sus anillos sustituyen a los de V₂ e impar (un solo significado por anillo). */
      const isV2 =
        !search &&
        (node.partition === 2 ||
          (scene.showBipartition &&
            scene.analysis.isBipartite &&
            scene.analysis.bipartiteColors[index] === 2));
      const isOdd =
        !search && !scene.directed && degree > 0 && degree % 2 !== 0;
      const radius =
        isHovered || isSource || isCurrent ? NODE_HOVER_RADIUS : NODE_RADIUS;
      const isActive = isHovered || isSource || isCurrent;
      const unseen = search !== null && !discovered.has(node.id);

      ctx.save();
      if (unseen) ctx.globalAlpha = SEARCH_UNSEEN_ALPHA;
      applyJelly(ctx, node.x, node.y, this.jelly.get(node.id));

      if (isHovered || isNeighbor || isSource || isCurrent) {
        ctx.save();
        ctx.globalAlpha = (isActive ? 0.32 : 0.16) * (unseen ? SEARCH_UNSEEN_ALPHA : 1);
        ctx.fillStyle = this.palette.halo;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Todos los nodos se dibujan como esfera sombreada; el foco (nodo
      // activo) solo añade un contorno fino y un halo suave, sin invertir.
      drawShadedSphere(ctx, node.x, node.y, radius, this.palette);

      if (isActive) {
        ctx.save();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = this.palette.rimActive;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const ringColor = this.palette.fgStrong;

      if (isV2) {
        // Partición V₂: anillo exterior discontinuo.
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = ringColor;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (isOdd) {
        // Grado impar: anillo sólido sobre la esfera.
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = ringColor;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (search && (frontier.has(node.id) || finished.has(node.id))) {
        // Recorrido: en la frontera (cola o pila), anillo discontinuo; terminado, anillo sólido.
        ctx.save();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = ringColor;
        ctx.setLineDash(frontier.has(node.id) ? [3, 3] : []);
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (isSource) {
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = ringColor;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // Etiqueta: mono pequeño, tamaño constante (billboard), fuera del disco.
      ctx.save();
      if (unseen) ctx.globalAlpha = 0.55;
      ctx.fillStyle = this.palette.fgStrong;
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const labelX = node.x + radius + 8;
      const labelWidth = ctx.measureText(node.label).width;
      const labelFits = labelX + labelWidth <= this.width - 12;
      ctx.textAlign = labelFits ? 'left' : 'right';
      ctx.fillText(
        node.label,
        labelFits ? labelX : node.x - radius - 8,
        node.y,
      );
      ctx.restore();

      const searchBadge = search ? this.searchBadge(searchKind, search, node.id) : null;
      if (searchBadge !== null || (!search && scene.showDegrees)) {
        const inDegree = scene.analysis.inDeg[index] ?? 0;
        const outDegree = scene.analysis.outDeg[index] ?? 0;
        const text =
          searchBadge ??
          (scene.directed ? `−${inDegree} +${outDegree}` : `deg ${degree}`);
        const strongBadge = searchBadge !== null ? isCurrent : isOdd;
        ctx.font = '600 9px "JetBrains Mono", monospace';
        const textWidth = ctx.measureText(text).width;
        const badgeWidth = textWidth + 10;
        const badgeHeight = 16;
        const above = node.y + radius + badgeHeight + 12 > this.height;
        const badgeX = node.x - badgeWidth / 2;
        const badgeY = above
          ? node.y - radius - badgeHeight - DEGREE_GAP
          : node.y + radius + DEGREE_GAP;

        ctx.save();
        ctx.fillStyle = this.palette.badge;
        ctx.strokeStyle = strongBadge
          ? this.palette.fgStrong
          : this.palette.rule;
        ctx.lineWidth = 1;
        roundRect(
          ctx,
          badgeX,
          badgeY,
          badgeWidth,
          badgeHeight,
          2,
        );
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = strongBadge ? this.palette.fgStrong : this.palette.fgMuted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          text,
          node.x,
          badgeY + badgeHeight / 2 + 0.5,
        );
        ctx.restore();
      }
    });
  }

  /** Badge del recorrido: `d=2` en BFS; `d/f` en DFS (`3/·` mientras no termina). Nada si no se descubrió. */
  private searchBadge(kind: SearchKind, step: SearchStep, id: number): string | null {
    if (kind === 'bfs') {
      const depth = step.depth[id];
      return depth === undefined ? null : `d=${depth}`;
    }
    const d = step.discoveredAt[id];
    if (d === undefined) return null;
    const f = step.finishedAt[id];
    return `${d}/${f === undefined ? '·' : f}`;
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

    ctx.fillStyle = this.palette.fgSoft;
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.emptyText.title, centerX, centerY - 16);

    ctx.fillStyle = this.palette.fgDim;
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText(
      this.emptyText.hint,
      centerX,
      centerY + 8,
    );
  }
}
