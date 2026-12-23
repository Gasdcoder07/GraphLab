/*
 * Diccionario fuente (español). `en.ts` implementa el mismo tipo `Messages`,
 * así que una clave sin traducir rompe el chequeo de tipos.
 * Textos con parámetros = funciones. Una sección por zona en `es/`.
 */
import { common } from './es/common';
import { curriculum } from './es/curriculum';
import { graph } from './es/graph';
import { guide } from './es/guide';
import { hash } from './es/hash';
import { heap } from './es/heap';
import { home } from './es/home';
import { lessons } from './es/lessons';
import { lib } from './es/lib';
import { quiz } from './es/quiz';
import { list } from './es/list';
import { stack } from './es/stack';
import { topic } from './es/topic';
import { steps, tree } from './es/tree';

export const es = {
  ...common,
  home,
  graph,
  guide,
  steps,
  tree,
  list,
  hash,
  heap,
  stack,
  lib,
  curriculum,
  topic,
  lessons,
  quiz,
};

export type Messages = typeof es;
