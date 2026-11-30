import type { GraphAnalysis } from './analysis';
import type { GraphEdge, GraphMode, GraphNode } from '../types';
import { buildTraversal, computeDepths } from './traversal';

const NODE_RADIUS = 20;
const NODE_HOVER_RADIUS = 22;
const NODE_HIT_RADIUS = 26;
const EDGE_CURVE_STEP = 34;
const DEGREE_GAP = 6;
const EDGE_WIDTH = 1.5;
const HIGHLIGHT_WIDTH = 2.4;
const MIN_EDGE_WIDTH = 0.6;
const MAX_EDGE_ALPHA = 0.16;
const PULSE_RADIUS = 2;
const PULSE_SPEED_PX_PER_MS = 0.09;
const EDGE_COLOR = 'rgba(255, 255, 255, 0.74)';
const EDGE_COLOR_HOVERED = '#ffffff';

/*
 * Feedback gelatinoso al manipular un vértice: muelles amortiguados sobre la
 * escala y el estiramiento. Subamortiguados para un rebote leve, no elástico.
 */
const JELLY_STIFFNESS = 320;
const JELLY_DAMPING = 15;
const JELLY_GRAB_SCALE = 1.07;
const JELLY_MAX_STRETCH = 0.12;
const JELLY_SPEED_FOR_MAX = 1400; // px/s que producen el estiramiento máximo
const JELLY_REST_EPSILON = 0.0005;

interface JellyState {
  lastX: number;
  lastY: number;
  speed: number;
  angle: number;
  scale: number;
  scaleVelocity: number;
  stretch: number;
  stretchVelocity: number;
}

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
}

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

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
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
  private nodes: GraphNode[] = [];
  private pulseKey = '';
  private pulseStartedAt = 0;
  private jelly = new Map<number, JellyState>();
  private lastFrameAt = 0;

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
    this.background = this.buildBackground();
  }

  draw(scene: Scene): void {
    if (this.width <= 0 || this.height <= 0) return;
    const { ctx } = this;

    ctx.clearRect(0, 0, this.width, this.height);
    if (this.background) {
      ctx.drawImage(this.background, 0, 0, this.width, this.height);
    }

    this.nodes = scene.nodes;
    this.updateJelly(scene);
    this.geometries = buildEdgeGeometries(scene.nodes, scene.edges);
    this.drawEdges(scene);
    this.drawEdgeGuide(scene);
    this.drawNodes(scene);

    if (scene.nodes.length === 0) {
      this.drawEmptyState();
    }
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

  /**
   * Esfera con sombreado continuo (degradado radial) en grises sobre negro.
   *
   * La luz viene de la esquina superior izquierda; el relieve se lee como un
   * objeto 3D minimalista sin tramado, distinto del disco blanco del foco.
   */
  private drawShadedSphere(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
  ): void {
    const gradient = ctx.createRadialGradient(
      x - radius * 0.35,
      y - radius * 0.4,
      radius * 0.1,
      x,
      y,
      radius,
    );
    gradient.addColorStop(0, '#e6e6e6');
    gradient.addColorStop(0.55, '#8a8a8a');
    gradient.addColorStop(1, '#2a2a2a');

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.stroke();
    ctx.restore();
  }

  /** Fondo liso: viñeta radial suave y retícula de puntos, sin tramado. */
  private buildBackground(): HTMLCanvasElement {
    const width = Math.max(1, Math.round(this.width));
    const height = Math.max(1, Math.round(this.height));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    ctx.fillStyle = '#080808';
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.32,
      0,
      width * 0.5,
      height * 0.32,
      Math.max(width, height) * 0.62,
    );
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.07)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
    for (let x = 14; x < width; x += 24) {
      for (let y = 14; y < height; y += 24) {
        ctx.fillRect(x, y, 1, 1);
      }
    }

    return canvas;
  }

  private drawEdges(scene: Scene): void {
    const { ctx } = this;
    const hoveredNodeId = scene.hoveredNodeId;
    const depths = computeDepths(scene.nodes, scene.edges);
    const traversalRootId = this.resolveTraversalRoot(scene);
    const traversal = buildTraversal(
      scene.nodes,
      scene.edges,
      scene.directed,
      traversalRootId,
    );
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
        ? EDGE_COLOR_HOVERED
        : EDGE_COLOR;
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
            (highlighted || isPulse) ? EDGE_COLOR_HOVERED : EDGE_COLOR,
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
            (highlighted || isPulse) ? EDGE_COLOR_HOVERED : EDGE_COLOR,
          );
        }
      }

      ctx.restore();
    });

    this.drawPulseDot(pulse);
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
    ctx.fillStyle = EDGE_COLOR_HOVERED;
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

  private resolvePulse(
    traversal: GraphEdge[],
  ): { edgeId: number; x: number; y: number } | null {
    if (this.geometries.length === 0 || traversal.length === 0) return null;

    const geometryById = new Map<number, EdgeGeometry>();
    this.geometries.forEach((geometry) =>
      geometryById.set(geometry.edge.id, geometry),
    );

    const segments: Array<{ geometry: EdgeGeometry; length: number }> = [];
    let totalLength = 0;
    for (const edge of traversal) {
      const geometry = geometryById.get(edge.id);
      if (!geometry) continue;
      const length = pathLength(geometry);
      if (length <= 0) continue;
      segments.push({ geometry, length });
      totalLength += length;
    }
    if (segments.length === 0 || totalLength <= 0) return null;

    const elapsed = performance.now() - this.pulseStartedAt;
    const key = traversal.map((edge) => edge.id).join('|');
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
    ctx.strokeStyle = '#ffffff';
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
    ctx.fillStyle = '#ffffff';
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
      if (node) {
        this.jelly.set(node.id, {
          lastX: node.x,
          lastY: node.y,
          speed: 0,
          angle: 0,
          scale: 1,
          scaleVelocity: 0,
          stretch: 0,
          stretchVelocity: 0,
        });
      }
    }

    if (dt === 0) return;

    for (const [id, state] of this.jelly) {
      const node = scene.nodes.find((item) => item.id === id);
      if (!node) {
        this.jelly.delete(id);
        continue;
      }
      const dragging = scene.draggingId === id;

      const dx = node.x - state.lastX;
      const dy = node.y - state.lastY;
      state.lastX = node.x;
      state.lastY = node.y;
      const instantSpeed = dragging ? Math.hypot(dx, dy) / dt : 0;
      // Suavizado exponencial de la velocidad para evitar tirones.
      state.speed += (instantSpeed - state.speed) * Math.min(1, dt * 14);
      if (dragging && Math.hypot(dx, dy) > 0.5) {
        state.angle = Math.atan2(dy, dx);
      }

      const scaleTarget = dragging ? JELLY_GRAB_SCALE : 1;
      const stretchTarget = dragging
        ? Math.min(1, state.speed / JELLY_SPEED_FOR_MAX) * JELLY_MAX_STRETCH
        : 0;

      state.scaleVelocity +=
        (JELLY_STIFFNESS * (scaleTarget - state.scale) -
          JELLY_DAMPING * state.scaleVelocity) *
        dt;
      state.scale += state.scaleVelocity * dt;

      state.stretchVelocity +=
        (JELLY_STIFFNESS * (stretchTarget - state.stretch) -
          JELLY_DAMPING * state.stretchVelocity) *
        dt;
      state.stretch += state.stretchVelocity * dt;

      const atRest =
        !dragging &&
        Math.abs(state.scale - 1) < JELLY_REST_EPSILON &&
        Math.abs(state.scaleVelocity) < JELLY_REST_EPSILON * 10 &&
        Math.abs(state.stretch) < JELLY_REST_EPSILON &&
        Math.abs(state.stretchVelocity) < JELLY_REST_EPSILON * 10;
      if (atRest) this.jelly.delete(id);
    }
  }

  /** Aplica la deformación gelatinosa del vértice al contexto (si la hay). */
  private applyJelly(ctx: CanvasRenderingContext2D, node: GraphNode): void {
    const state = this.jelly.get(node.id);
    if (!state) return;
    // Conserva aproximadamente el área: se estira en la dirección del
    // movimiento y se estrecha en la perpendicular.
    const along = state.scale * (1 + state.stretch);
    const across = state.scale * (1 - state.stretch * 0.6);
    ctx.translate(node.x, node.y);
    ctx.rotate(state.angle);
    ctx.scale(along, across);
    ctx.rotate(-state.angle);
    ctx.translate(-node.x, -node.y);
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

    scene.nodes.forEach((node, index) => {
      const degree = scene.analysis.deg[index] ?? 0;
      const isHovered = hoveredNodeId === node.id;
      const isNeighbor = neighborIds.has(node.id);
      const isSource = scene.edgeSource === node.id;
      const isV2 =
        node.partition === 2 ||
        (scene.showBipartition &&
          scene.analysis.isBipartite &&
          scene.analysis.bipartiteColors[index] === 2);
      const isOdd =
        !scene.directed && degree > 0 && degree % 2 !== 0;
      const radius =
        isHovered || isSource ? NODE_HOVER_RADIUS : NODE_RADIUS;
      const isActive = isHovered || isSource;

      ctx.save();
      this.applyJelly(ctx, node);

      if (isHovered || isNeighbor || isSource) {
        ctx.save();
        ctx.globalAlpha = isActive ? 0.32 : 0.16;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Todos los nodos se dibujan como esfera sombreada; el foco (nodo
      // activo) solo añade un contorno fino y un halo suave, sin invertir.
      this.drawShadedSphere(ctx, node.x, node.y, radius);

      if (isActive) {
        ctx.save();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const ringColor = '#ffffff';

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
      ctx.fillStyle = '#ffffff';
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

      if (scene.showDegrees) {
        const inDegree = scene.analysis.inDeg[index] ?? 0;
        const outDegree = scene.analysis.outDeg[index] ?? 0;
        const text = scene.directed
          ? `−${inDegree} +${outDegree}`
          : `deg ${degree}`;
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
        ctx.fillStyle = 'rgba(5, 5, 5, 0.94)';
        ctx.strokeStyle = isOdd
          ? '#ffffff'
          : 'rgba(125, 125, 125, 0.7)';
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

        ctx.fillStyle = isOdd ? '#ffffff' : '#d8d8d8';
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

  private drawEmptyState(): void {
    const { ctx } = this;
    const centerX = this.width / 2;
    const centerY = this.height / 2;

    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(centerX - 44, centerY - 64, 88, 26);
    ctx.restore();

    ctx.fillStyle = '#e8e8e8';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SIN VÉRTICES', centerX, centerY - 16);

    ctx.fillStyle = '#8a8a8a';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText(
      'ELIGE UNA FAMILIA O USA + VÉRTICE',
      centerX,
      centerY + 8,
    );
  }
}
