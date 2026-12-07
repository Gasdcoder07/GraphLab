import { useEffect, useState } from 'react';

export type Route = { name: 'home' } | { name: 'graph' } | { name: 'tree' } | { name: 'list' } | { name: 'hash' };

const HOME_HASH = '#/';
const GRAPH_HASH = '#/grafos';
const TREE_HASH = '#/arboles';
const LIST_HASH = '#/listas';
const HASHMAP_HASH = '#/hash';

export function parseRoute(hash: string): Route {
  const clean = hash
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .toLowerCase();

  if (clean === 'grafos' || clean === 'graph') {
    return { name: 'graph' };
  }

  if (clean === 'arboles' || clean === 'trees') {
    return { name: 'tree' };
  }

  if (clean === 'listas' || clean === 'lists') {
    return { name: 'list' };
  }

  if (clean === 'hash' || clean === 'hashes') {
    return { name: 'hash' };
  }

  return { name: 'home' };
}

export function navigate(path: '/grafos' | '/arboles' | '/listas' | '/hash' | '/') {
  const target = path === '/grafos' || path === '/arboles' || path === '/listas' || path === '/hash' ? path : '/';
  window.location.hash = `#${target}`;
}

export function useHashRoute(): Route {
  const [hash, setHash] = useState(() =>
    typeof window === 'undefined' ? HOME_HASH : window.location.hash,
  );

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', HOME_HASH);
    }

    const handleChange = () => setHash(window.location.hash);

    window.addEventListener('hashchange', handleChange);
    return () => window.removeEventListener('hashchange', handleChange);
  }, []);

  return parseRoute(hash);
}

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
}

export { GRAPH_HASH, HASHMAP_HASH, HOME_HASH, LIST_HASH, TREE_HASH };
