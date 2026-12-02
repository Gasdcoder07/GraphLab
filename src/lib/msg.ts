/*
 * Mensajes independientes del idioma para la lógica pura (trazas, invariantes,
 * validación y avisos). La lógica emite `{ id, args }`; la UI lo formatea con
 * el diccionario activo (`t.lib`). Así cambiar de idioma también traduce el
 * historial de pasos ya ejecutados.
 *
 * Solo se importa el *tipo* del diccionario: no hay dependencia en tiempo de
 * ejecución de `lib/` hacia `i18n/`.
 */
import type { LibTexts } from '../i18n/es/lib';

export type MsgId = keyof LibTexts;

export type MsgArgs<K extends MsgId> = Parameters<LibTexts[K]>;

export interface Msg {
  id: MsgId;
  args: readonly unknown[];
}

export function msg<K extends MsgId>(id: K, ...args: MsgArgs<K>): Msg {
  return { id, args };
}

/** Texto literal (números, conteos, valores ya formateados). */
export const raw = (text: string | number): Msg => msg('raw', String(text));

export function formatMsg(texts: LibTexts, message: Msg): string {
  return (texts[message.id] as (...args: unknown[]) => string)(...message.args);
}

/** Error de la lógica pura con mensaje traducible (el reducer lo convierte en aviso). */
export class MsgError extends Error {
  readonly msg: Msg;

  constructor(message: Msg) {
    super(String(message.id));
    this.msg = message;
  }
}
