/*
 * Diccionario fuente (español). `en.ts` implementa el mismo tipo `Messages`,
 * así que una clave sin traducir rompe el chequeo de tipos.
 * Textos con parámetros = funciones. Una sección por zona en `es/`.
 */
import { common } from './es/common';
import { graph } from './es/graph';
import { hash } from './es/hash';
import { home } from './es/home';
import { lib } from './es/lib';
import { list } from './es/list';
import { steps, tree } from './es/tree';

export const es = {
  ...common,
  home,
  graph,
  steps,
  tree,
  list,
  hash,
  lib,
};

export type Messages = typeof es;
