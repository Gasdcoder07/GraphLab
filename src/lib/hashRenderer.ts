import { buildDotGridBackground } from './canvasShared';
import { memoLayout } from './memoLayout';
import { DARK_PALETTE, type CanvasPalette } from './canvasPalette';
import { layoutHash, type HashGeometry, type Pos } from './hash/layout';
import { clustersOf, probePathOf } from './hash/representations';
import type { HashView } from './hash/types';
import { isOpen } from './hash/types';

/*
 * Renderer imperativo de HASH/LAB (DESIGN.md Parte X). No hay nodos que
 * arrastrar: la estructura es una fila de casillas fijas. Cada paso se lee por
 * la casilla del foco (invertida), los arcos de sondeo sobre la fila y la
 * píldora de la clave en curso. Monocromo: sin color semántico.
 */

export type { Pos };

/** Elemento bajo el cursor: casilla (y clave, si la hay) o entrada de una cadena. */
export interface HashHit {
  slot: number;
  key: number | null;
  /** Posición en la cadena (solo encadenamiento). */
  index: number | null;
}

export interface HashScene {
  view: HashView;
  focus: number | null;
  chainFocus: number | null;
  probes: number[];
  changed: number[];
  showIndices: boolean;
  showProbes: boolean;
  showClusters: boolean;
  /** Si es false, el paso se dibuja de inmediato (prefers-reduced-motion o toggle). */
  animate: boolean;
  hovered: HashHit | null;
  /** false con prefers-reduced-motion. */
  motion: boolean;
}

const TWEEN_MS = 240;
const HIGHLIGHT_WIDTH = 2.4;
const DIM_ALPHA = 0.4;
const MONO = '"JetBrains Mono", ui-monospace, monospace';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  hit: HashHit;
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Posición de cada clave en la vista: casilla, entrada de cadena, píldora en curso o pendiente. */
function keyPositions(view: HashView, geo: HashGeometry, focus: number | null): Map<number, Pos> {
  const out = new Map<number, Pos>();
  view.slots.forEach((slot, i) => {
    if (slot.kind === 'key') out.set(slot.key, geo.slots[i]);
  });
  view.chains.forEach((chain, j) => chain.forEach((key, p) => out.set(key, geo.entry(j, p))));
  view.pending.forEach((key, i) => out.set(key, geo.pending[i]));
  if (view.incoming !== null && !out.has(view.incoming)) out.set(view.incoming, incomingPos(geo, focus));
  return out;
}

/** La clave en curso flota sobre la casilla del foco, por encima de los arcos. */
function incomingPos(geo: HashGeometry, focus: number | null): Pos {
  const anchor = focus !== null && geo.slots[focus] ? geo.slots[focus] : geo.slots[0] ?? { x: 0, y: 0 };
  const top = anchor.y - geo.cell / 2 - geo.arcRoom;
  return { x: anchor.x, y: top + 10 * geo.scale };
}

const hashGeometry = memoLayout(layoutHash);

export class HashRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private scene: HashScene | null = null;
  private currentView: HashView | null = null;
  private previous: { view: HashView; focus: number | null } | null = null;
  private tweenStart = 0;
  private tweening = false;
  private background: HTMLCanvasElement | null = null;
  private rects: Rect[] = [];
  private palette: CanvasPalette = DARK_PALETTE;
  private texts = { pending: 'pendientes' };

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

  setTexts(texts: { pending: string }): void {
    this.texts = texts;
  }

  /** Cambia la paleta del tema y rehace el fondo cacheado. El llamador redibuja. */
  setPalette(palette: CanvasPalette): void {
    this.palette = palette;
    if (this.width > 0 && this.height > 0) {
      this.background = buildDotGridBackground(this.width, this.height, palette);
    }
  }

  /** Fija la escena. Si cambia la vista y `animate` está activo, las claves se interpolan desde el paso anterior. */
  setScene(scene: HashScene, now: number): void {
    if (this.currentView !== scene.view) {
      this.previous = scene.animate && this.currentView && this.scene ? { view: this.currentView, focus: this.scene.focus } : null;
      this.tweenStart = now;
      this.tweening = this.previous !== null;
      this.currentView = scene.view;
    }
    this.scene = scene;
  }

  tick(now: number): boolean {
    if (!this.scene || this.width <= 0) return false;
    const raw = this.tweening ? Math.min(1, Math.max(0, (now - this.tweenStart) / TWEEN_MS)) : 1;
    if (raw >= 1) {
      this.previous = null;
      this.tweening = false;
    }
    this.draw(this.scene, ease(raw));
    return this.tweening;
  }

  /** Casilla o entrada bajo (x, y) según el último cuadro dibujado; las entradas ganan. */
  hitTest(x: number, y: number): HashHit | null {
    for (let i = this.rects.length - 1; i >= 0; i--) {
      const r = this.rects[i];
      if (x >= r.x - 3 && x <= r.x + r.w + 3 && y >= r.y - 3 && y <= r.y + r.h + 3) return r.hit;
    }
    return null;
  }

  /* ---------------------------------------------------------------- dibujo */

  private draw(scene: HashScene, t: number): void {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.background) ctx.drawImage(this.background, 0, 0, this.width, this.height);
    this.rects = [];

    const view = scene.view;
    const open = isOpen(view.variant);
    const geo = hashGeometry(view, this.width, this.height);
    const s = geo.scale;

    /* Interpolación por clave: las claves son únicas, así que identifican su caja entre pasos. */
    const target = keyPositions(view, geo, scene.focus);
    let from: Map<number, Pos> | null = null;
    if (this.previous && t < 1) {
      const prevGeo = hashGeometry(this.previous.view, this.width, this.height);
      from = keyPositions(this.previous.view, prevGeo, this.previous.focus);
    }
    const posOf = (key: number): Pos => {
      const to = target.get(key) ?? { x: 0, y: 0 };
      const start = from?.get(key);
      if (!start || t >= 1) return to;
      return { x: start.x + (to.x - start.x) * t, y: start.y + (to.y - start.y) * t };
    };
    const moving = (key: number) => {
      const start = from?.get(key);
      const to = target.get(key);
      return !!start && !!to && t < 1 && Math.hypot(start.x - to.x, start.y - to.y) > 0.5;
    };

    /* Ruta resaltada: la de la clave bajo el cursor o la del paso. */
    const hoveredKey = scene.hovered?.key ?? null;
    const hoverPath = hoveredKey !== null ? probePathOf(view, hoveredKey) : null;
    const path = hoverPath ?? (scene.showProbes ? scene.probes : []);
    const inPath = new Set(hoverPath ?? []);
    const dimmed = (i: number) => hoverPath !== null && !inPath.has(i);

    if (open && scene.showClusters) this.drawClusters(view, geo);
    if (open && path.length > 0) this.drawProbeArcs(geo, path, hoverPath !== null);

    /* Casillas. */
    const changed = new Set(scene.changed);
    view.slots.forEach((slot, i) => {
      const p = geo.slots[i];
      const focused = scene.focus === i && (open || scene.chainFocus === null);
      const hovered = scene.hovered?.slot === i && scene.hovered.index === null;
      ctx.save();
      ctx.globalAlpha = dimmed(i) ? DIM_ALPHA : 1;
      if (focused || hovered) this.drawHalo(p.x - geo.cell / 2, p.y - geo.cell / 2, geo.cell, geo.cell, focused);
      if (open) {
        const hideText = slot.kind === 'key' && moving(slot.key);
        this.drawSlot(slot, p, geo.cell, s, { focused, active: hovered || changed.has(i), hideText });
      } else {
        this.drawBucket(view.chains[i].length === 0, i, p, geo.cell, s, {
          focused: scene.focus === i,
          active: hovered || changed.has(i),
          showIndex: scene.showIndices,
        });
      }
      ctx.restore();
      const hit: HashHit = { slot: i, key: slot.kind === 'key' ? slot.key : null, index: null };
      this.rects.push({ x: p.x - geo.cell / 2, y: p.y - geo.cell / 2, w: geo.cell, h: geo.cell, hit });

      if (open && scene.showIndices) {
        ctx.save();
        ctx.globalAlpha = dimmed(i) ? DIM_ALPHA : 1;
        ctx.font = `500 ${Math.max(8, Math.round(10 * s))}px ${MONO}`;
        ctx.fillStyle = scene.focus === i ? this.palette.fg : this.palette.label;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`[${i}]`, p.x, p.y + geo.cell / 2 + 10 * Math.max(0.8, s));
        ctx.restore();
      }
    });

    /* Cadenas (encadenamiento): punteros y entradas. */
    if (!open) {
      view.chains.forEach((chain, j) => {
        const bucket = geo.slots[j];
        let tail: Pos = { x: bucket.x, y: bucket.y + geo.cell / 2 - 5 * s };
        chain.forEach((key, p) => {
          const at = posOf(key);
          const focused = scene.focus === j && scene.chainFocus === p;
          const visited = scene.focus === j && scene.chainFocus !== null && p < scene.chainFocus;
          const hovered = scene.hovered?.slot === j && scene.hovered.index === p;
          const hoverDim = hoveredKey !== null && scene.hovered?.slot !== j;
          ctx.save();
          ctx.globalAlpha = hoverDim ? DIM_ALPHA : 1;
          this.drawLink(tail, { x: at.x - geo.entryW / 2 + (geo.entryW - 12 * s) / 2, y: at.y - geo.entryH / 2 }, s, focused || visited || hovered);
          if (focused || hovered) this.drawHalo(at.x - geo.entryW / 2, at.y - geo.entryH / 2, geo.entryW, geo.entryH, focused);
          this.drawEntry(key, at, geo, p === chain.length - 1, focused, hovered || (changed.has(j) && p === chain.length - 1));
          ctx.restore();
          this.rects.push({
            x: at.x - geo.entryW / 2,
            y: at.y - geo.entryH / 2,
            w: geo.entryW,
            h: geo.entryH,
            hit: { slot: j, key, index: p },
          });
          tail = { x: at.x + geo.entryW / 2 - 6 * s, y: at.y + geo.entryH / 2 - 4 * s };
        });
      });
    }

    /* Claves pendientes del rehash. */
    if (view.pending.length > 0) {
      const first = geo.pending[0];
      ctx.save();
      ctx.font = `500 ${Math.max(8, Math.round(10 * s))}px ${MONO}`;
      ctx.fillStyle = this.palette.label;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(this.texts.pending.toUpperCase(), this.width / 2, first.y - 14);
      ctx.restore();
      view.pending.forEach((key) => {
        if (!moving(key)) this.drawPill(String(key), posOf(key), s, false);
      });
    }

    /* Claves en movimiento (entre casillas, desde la píldora o desde pendientes). */
    if (from) {
      for (const key of target.keys()) {
        if (!moving(key) || key === view.incoming) continue;
        if (view.pending.includes(key)) {
          this.drawPill(String(key), posOf(key), s, false);
          continue;
        }
        if (open) this.drawPill(String(key), posOf(key), s, true);
      }
    }

    /* Clave en curso. */
    if (view.incoming !== null) {
      const at = posOf(view.incoming);
      const anchor = scene.focus !== null ? geo.slots[scene.focus] : null;
      if (anchor) {
        ctx.save();
        ctx.strokeStyle = this.palette.edgeFaint;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(at.x, at.y + 10 * s);
        ctx.lineTo(anchor.x, anchor.y - geo.cell / 2 - 3);
        ctx.stroke();
        ctx.restore();
      }
      this.drawPill(`k = ${view.incoming}`, at, s, true);
    }
  }

  private drawHalo(x: number, y: number, w: number, h: number, strong: boolean): void {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha *= strong ? 0.32 : 0.16;
    ctx.fillStyle = this.palette.halo;
    ctx.beginPath();
    ctx.roundRect(x - 9, y - 9, w + 18, h + 18, 10);
    ctx.fill();
    ctx.restore();
  }

  /** Casilla del direccionamiento abierto: vacía (contorno), ocupada (caja con degradado) o lápida (trama). */
  private drawSlot(
    slot: HashView['slots'][number],
    p: Pos,
    size: number,
    s: number,
    opts: { focused: boolean; active: boolean; hideText: boolean },
  ): void {
    const { ctx } = this;
    const x = p.x - size / 2;
    const y = p.y - size / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 3);
    if (opts.focused) {
      ctx.fillStyle = this.palette.fg;
      ctx.fill();
    } else if (slot.kind === 'key') {
      const gradient = ctx.createLinearGradient(x, y, x, y + size);
      gradient.addColorStop(0, this.palette.box0);
      gradient.addColorStop(0.6, this.palette.box1);
      gradient.addColorStop(1, this.palette.box2);
      ctx.fillStyle = gradient;
      ctx.fill();
    } else {
      ctx.fillStyle = this.palette.cutout;
      ctx.fill();
      if (slot.kind === 'tombstone') {
        /* Trama diagonal: borrado perezoso. */
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = this.palette.fgDim;
        ctx.lineWidth = 1;
        for (let d = -size; d < size; d += 5) {
          ctx.beginPath();
          ctx.moveTo(x + d, y + size);
          ctx.lineTo(x + d + size, y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.lineWidth = opts.active || opts.focused ? 1.5 : 1;
    ctx.strokeStyle = opts.active || opts.focused ? this.palette.rimActive : slot.kind === 'empty' ? this.palette.rule : this.palette.rim;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 3);
    ctx.stroke();

    const label = slot.kind === 'key' ? (opts.hideText ? '' : String(slot.key)) : slot.kind === 'tombstone' ? 'DEL' : '';
    if (label) {
      const base = slot.kind === 'tombstone' ? 9 : label.length > 3 ? 11 : 13;
      ctx.font = `700 ${Math.max(7, Math.round(base * s))}px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (slot.kind === 'tombstone' && !opts.focused) {
        const w = ctx.measureText(label).width + 6;
        ctx.fillStyle = this.palette.cutout;
        ctx.fillRect(p.x - w / 2, p.y - 7 * s, w, 14 * s);
        ctx.fillStyle = this.palette.fg;
      } else {
        ctx.fillStyle = opts.focused ? this.palette.cutout : this.palette.onSphere;
      }
      ctx.fillText(label, p.x, p.y + 0.5);
    }
    ctx.restore();
  }

  /** Cubeta del encadenamiento: celda de puntero con el índice; barra diagonal si la cadena está vacía. */
  private drawBucket(
    empty: boolean,
    index: number,
    p: Pos,
    size: number,
    s: number,
    opts: { focused: boolean; active: boolean; showIndex: boolean },
  ): void {
    const { ctx } = this;
    const x = p.x - size / 2;
    const y = p.y - size / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 3);
    if (opts.focused) {
      ctx.fillStyle = this.palette.fg;
    } else {
      const gradient = ctx.createLinearGradient(x, y, x, y + size);
      gradient.addColorStop(0, this.palette.box0);
      gradient.addColorStop(0.6, this.palette.box1);
      gradient.addColorStop(1, this.palette.box2);
      ctx.fillStyle = gradient;
    }
    ctx.fill();
    ctx.lineWidth = opts.active || opts.focused ? 1.5 : 1;
    ctx.strokeStyle = opts.active || opts.focused ? this.palette.rimActive : this.palette.rim;
    ctx.stroke();

    if (opts.showIndex) {
      ctx.font = `700 ${Math.max(7, Math.round(12 * s))}px ${MONO}`;
      ctx.fillStyle = opts.focused ? this.palette.cutout : this.palette.onSphere;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(index), p.x, p.y - size * 0.12);
    }
    const ink = opts.focused ? this.palette.cutout : this.palette.dividerStrong;
    if (empty) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x - 6 * s, y + size - 4 * s);
      ctx.lineTo(p.x + 6 * s, y + size - 14 * s);
      ctx.stroke();
    } else {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(p.x, y + size - 8 * s, 2.4 * Math.max(0.7, s), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Entrada de una cadena: `[clave · next]`, con barra diagonal en el último nodo. */
  private drawEntry(key: number, at: Pos, geo: HashGeometry, last: boolean, focused: boolean, active: boolean): void {
    const { ctx } = this;
    const s = geo.scale;
    const w = geo.entryW;
    const h = geo.entryH;
    const x = at.x - w / 2;
    const y = at.y - h / 2;
    const ptr = 12 * s;
    ctx.save();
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
    ctx.lineWidth = active || focused ? 1.5 : 1;
    ctx.strokeStyle = active || focused ? this.palette.rimActive : this.palette.rim;
    ctx.stroke();
    ctx.strokeStyle = focused ? this.palette.cutout : this.palette.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w - ptr, y + 3);
    ctx.lineTo(x + w - ptr, y + h - 3);
    ctx.stroke();
    if (last) {
      ctx.strokeStyle = focused ? this.palette.cutout : this.palette.dividerStrong;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + w - ptr + 3, y + h - 4);
      ctx.lineTo(x + w - 3, y + 4);
      ctx.stroke();
    }
    const text = String(key);
    ctx.font = `700 ${Math.max(7, Math.round((text.length > 3 ? 10 : 12) * s))}px ${MONO}`;
    ctx.fillStyle = focused ? this.palette.cutout : this.palette.onSphere;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + (w - ptr) / 2, at.y + 0.5);
    ctx.restore();
  }

  /** Puntero vertical de la cadena: punto de origen, tramo y flecha. */
  private drawLink(from: Pos, to: Pos, s: number, strong: boolean): void {
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = strong ? this.palette.fgStrong : this.palette.edge;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = strong ? 2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    const midY = (from.y + to.y) / 2;
    ctx.bezierCurveTo(from.x, midY, to.x, midY, to.x, to.y);
    ctx.stroke();
    const head = 6 * Math.max(0.7, s);
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - head * 0.5, to.y - head);
    ctx.lineTo(to.x + head * 0.5, to.y - head);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Arcos de sondeo sobre la fila: el último del paso en blanco 2.4 px, los anteriores al 50 %. */
  private drawProbeArcs(geo: HashGeometry, path: number[], hover: boolean): void {
    const { ctx } = this;
    const s = geo.scale;
    const top = (i: number): Pos => ({ x: geo.slots[i].x, y: geo.slots[i].y - geo.cell / 2 - 2 });
    const ordinals = new Map<number, number[]>();
    path.forEach((slot, i) => ordinals.set(slot, [...(ordinals.get(slot) ?? []), i]));

    for (let i = 1; i < path.length; i++) {
      const a = top(path[i - 1]);
      const b = top(path[i]);
      const last = i === path.length - 1;
      ctx.save();
      ctx.globalAlpha = last || hover ? 1 : 0.5;
      ctx.strokeStyle = last ? this.palette.fgStrong : this.palette.edge;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = last ? HIGHLIGHT_WIDTH : 1.5;
      let tangent: Pos;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      if (Math.hypot(a.x - b.x, a.y - b.y) < 1) {
        /* Sondeo que repite casilla (cuadrático): bucle sobre la propia casilla. */
        const r = geo.cell * 0.35;
        ctx.bezierCurveTo(a.x - r * 2, a.y - r * 3, b.x + r * 2, b.y - r * 3, b.x + 1, b.y);
        tangent = { x: -r * 2 + 1, y: r * 3 };
      } else {
        const rise = Math.min(geo.arcRoom * 0.62, 10 * s + Math.abs(b.x - a.x) * 0.22);
        const cy = Math.min(a.y, b.y) - rise;
        const c1 = { x: a.x, y: cy };
        const c2 = { x: b.x, y: cy };
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, b.x, b.y);
        tangent = { x: b.x - c2.x, y: b.y - c2.y };
      }
      ctx.stroke();
      const length = Math.hypot(tangent.x, tangent.y) || 1;
      const ux = tangent.x / length;
      const uy = tangent.y / length;
      const head = 6 * Math.max(0.7, s);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - ux * head - uy * head * 0.5, b.y - uy * head + ux * head * 0.5);
      ctx.lineTo(b.x - ux * head + uy * head * 0.5, b.y - uy * head - ux * head * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* Ordinal del sondeo en la esquina de cada casilla visitada. */
    ctx.save();
    const size = Math.max(7, Math.round(9 * s));
    ctx.font = `700 ${size}px ${MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const [slot, list] of ordinals) {
      const p = geo.slots[slot];
      const text = list.join(',');
      const w = ctx.measureText(text).width + 6;
      const x = p.x - geo.cell / 2 - 2;
      const y = p.y - geo.cell / 2 - size;
      ctx.fillStyle = this.palette.fg;
      ctx.beginPath();
      ctx.roundRect(x, y - size / 2 - 1, w, size + 3, 3);
      ctx.fill();
      ctx.fillStyle = this.palette.cutout;
      ctx.fillText(text, x + 3, y + 0.5);
    }
    ctx.restore();
  }

  /** Corchete bajo cada clúster primario (tramos de la misma fila), con su longitud. */
  private drawClusters(view: HashView, geo: HashGeometry): void {
    const { ctx } = this;
    const s = geo.scale;
    ctx.save();
    ctx.strokeStyle = this.palette.edgeFaint;
    ctx.fillStyle = this.palette.label;
    ctx.lineWidth = 1;
    ctx.font = `500 ${Math.max(8, Math.round(9 * s))}px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const cluster of clustersOf(view.slots)) {
      if (cluster.length < 2) continue;
      const members = Array.from({ length: cluster.length }, (_, k) => (cluster.start + k) % view.m);
      /* Se parte en tramos que comparten fila y son contiguos en pantalla. */
      const runs: number[][] = [];
      for (const i of members) {
        const run = runs[runs.length - 1];
        const prev = run?.[run.length - 1];
        if (run && prev !== undefined && i === prev + 1 && Math.abs(geo.slots[i].y - geo.slots[prev].y) < 1) run.push(i);
        else runs.push([i]);
      }
      runs.forEach((run, k) => {
        const a = geo.slots[run[0]];
        const b = geo.slots[run[run.length - 1]];
        const y = a.y + geo.cell / 2 + 22 * s;
        const x0 = a.x - geo.cell / 2;
        const x1 = b.x + geo.cell / 2;
        ctx.beginPath();
        ctx.moveTo(x0, y - 4);
        ctx.lineTo(x0, y);
        ctx.lineTo(x1, y);
        ctx.lineTo(x1, y - 4);
        ctx.stroke();
        if (k === 0) ctx.fillText(`×${cluster.length}`, (x0 + x1) / 2, y + 3);
      });
    }
    ctx.restore();
  }

  /** Píldora de clave: invertida para la clave en curso, con contorno para las pendientes. */
  private drawPill(text: string, at: Pos, s: number, inverted: boolean): void {
    const { ctx } = this;
    const size = Math.max(9, Math.round(11 * s));
    ctx.save();
    ctx.font = `700 ${size}px ${MONO}`;
    const w = ctx.measureText(text).width + 14;
    const h = size + 9;
    ctx.beginPath();
    ctx.roundRect(at.x - w / 2, at.y - h / 2, w, h, h / 2);
    ctx.fillStyle = inverted ? this.palette.fg : this.palette.cutout;
    ctx.fill();
    ctx.strokeStyle = this.palette.fg;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = inverted ? this.palette.cutout : this.palette.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, at.x, at.y + 0.5);
    ctx.restore();
  }
}
