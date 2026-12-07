import { useEffect } from 'react';
import { navigate, useHashRoute } from './lib/router';
import { NavMenuProvider, type NavCurrent } from './components/NavMenu';
import { Home } from './pages/Home';
import { GraphLab } from './pages/GraphLab';
import { TreeLab } from './pages/TreeLab';
import { ListLab } from './pages/ListLab';
import { HashLab } from './pages/HashLab';
import { useGraphSession } from './state/useGraphSession';
import { useTreeSession } from './state/useTreeSession';
import { useListSession } from './state/useListSession';
import { useHashSession } from './state/useHashSession';
import { useT } from './prefs/PrefsProvider';

export default function App() {
  const route = useHashRoute();
  const session = useGraphSession();
  /* La sesión de árboles vive aquí para sobrevivir a la navegación, como la de grafos. */
  const treeSession = useTreeSession();
  const listSession = useListSession();
  const hashSession = useHashSession();
  const t = useT();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [route.name]);

  useEffect(() => {
    document.title =
      route.name === 'graph'
        ? t.titles.graph
        : route.name === 'tree'
          ? t.titles.tree
          : route.name === 'list'
            ? t.titles.list
            : route.name === 'hash'
              ? t.titles.hash
              : t.titles.home;
  }, [route.name, t]);

  /* El menú de laboratorios vive aquí: su cierre animado sobrevive al cambio de ruta. */
  const current: NavCurrent =
    route.name === 'graph'
      ? 'graphs'
      : route.name === 'tree'
        ? 'trees'
        : route.name === 'list'
          ? 'linked-lists'
          : route.name === 'hash'
            ? 'hash-maps'
            : 'home';

  return (
    <NavMenuProvider current={current}>
      {route.name === 'graph' ? (
        <GraphLab session={session} />
      ) : route.name === 'tree' ? (
        <TreeLab session={treeSession} />
      ) : route.name === 'list' ? (
        <ListLab session={listSession} />
      ) : route.name === 'hash' ? (
        <HashLab session={hashSession} />
      ) : (
        <Home onOpenGraph={() => navigate('/grafos')} />
      )}
    </NavMenuProvider>
  );
}
