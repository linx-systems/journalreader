import { useEffect, useState, useCallback, useRef } from 'react';
import { listUnits, listBoots, listRemoteUnits, listRemoteBoots } from '../lib/tauri';
import { LOCAL_TAB_ID, useConnectionStore } from '../stores/connectionStore';
import type { SystemUnit, BootInfo } from '../lib/types';

export type JournalSource = 'local' | 'remote' | 'unavailable';

/**
 * Which journal the active tab reads from:
 * - 'local' on the local tab
 * - 'remote' on a remote tab whose host is the connected one
 * - 'unavailable' on a remote tab that is not connected (local data must not
 *   be shown there)
 */
export function useActiveJournalSource(): JournalSource {
  const activeTabId = useConnectionStore((state) => state.activeTabId);
  const connectedHostId = useConnectionStore((state) => state.connectedHostId);
  const connectionStatus = useConnectionStore((state) => state.connectionStatus);

  if (activeTabId === LOCAL_TAB_ID) return 'local';
  if (connectedHostId === activeTabId && connectionStatus === 'connected') return 'remote';
  return 'unavailable';
}

/**
 * Fetch a list for the active journal source. Only the newest request may
 * update state, so a slow response for a previous tab cannot overwrite the
 * current one.
 */
function useSourceList<T>(
  fetchLocal: () => Promise<T[]>,
  fetchRemote: () => Promise<T[]>,
) {
  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const source = useActiveJournalSource();

  const fetchItems = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const isCurrent = () => requestId === requestIdRef.current;

    if (source === 'unavailable') {
      setItems([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const result = source === 'remote' ? await fetchRemote() : await fetchLocal();
      if (!isCurrent()) return;
      setItems(result);
      setError(null);
    } catch (err) {
      if (!isCurrent()) return;
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (isCurrent()) setIsLoading(false);
    }
  }, [source, fetchLocal, fetchRemote]);

  useEffect(() => {
    fetchItems();
    return () => {
      // Invalidate in-flight requests from this source
      requestIdRef.current += 1;
    };
  }, [fetchItems]);

  return { items, isLoading, error, refresh: fetchItems };
}

export function useUnits() {
  const { items, isLoading, error, refresh } = useSourceList<SystemUnit>(listUnits, listRemoteUnits);
  return { units: items, isLoading, error, refresh };
}

export function useBoots() {
  const { items, isLoading, error, refresh } = useSourceList<BootInfo>(listBoots, listRemoteBoots);
  return { boots: items, isLoading, error, refresh };
}
