import { useEffect, useCallback } from 'react';
import { listen, UnlistenFn } from '@tauri-apps/api/event';
import { LOCAL_TAB_ID, useConnectionStore } from '../stores/connectionStore';
import { useOfflineStore } from '../stores/offlineStore';
import type {
  SyncProgressEvent,
  SyncCompletedEvent,
  SyncFailedEvent,
} from '../lib/offlineTypes';

// Shared, ref-counted Tauri event listeners. Every mounted hook instance holds
// a reference; listeners are only removed when the last instance unmounts.
let listenerRefCount = 0;
// Bumped on every teardown so listeners that resolve after teardown are
// removed immediately instead of leaking.
let listenerGeneration = 0;
let activeUnlisteners: UnlistenFn[] = [];

function registerListener(promise: Promise<UnlistenFn>, generation: number) {
  promise
    .then((unlisten) => {
      if (generation === listenerGeneration && listenerRefCount > 0) {
        activeUnlisteners.push(unlisten);
      } else {
        unlisten();
      }
    })
    .catch((error) => {
      console.error('Failed to register offline sync listener:', error);
    });
}

function acquireListeners() {
  listenerRefCount += 1;
  if (listenerRefCount > 1) return;

  const generation = listenerGeneration;
  // Handlers read the store at event time so they never depend on which
  // hook instance registered them.
  registerListener(
    listen<SyncProgressEvent>('sync-progress', (event) => {
      useOfflineStore.getState().updateSyncProgress(event.payload);
    }),
    generation
  );

  registerListener(
    listen<SyncCompletedEvent>('sync-completed', async () => {
      const store = useOfflineStore.getState();
      store.updateSyncProgress(null);
      // Reload sync states and storage stats after sync completes
      await Promise.all([store.loadSyncStates(), store.loadStorageStats()]);
    }),
    generation
  );

  registerListener(
    listen<SyncFailedEvent>('sync-failed', async () => {
      const store = useOfflineStore.getState();
      store.updateSyncProgress(null);
      // Reload sync states after sync fails
      await store.loadSyncStates();
    }),
    generation
  );
}

function teardownListeners() {
  listenerGeneration += 1;
  const unlisteners = activeUnlisteners;
  activeUnlisteners = [];
  unlisteners.forEach((unlisten) => unlisten());
}

function releaseListeners() {
  if (listenerRefCount === 0) return;
  listenerRefCount -= 1;
  if (listenerRefCount === 0) {
    teardownListeners();
  }
}

/**
 * Hook for managing offline sync state and event listening.
 * Sets up listeners for sync-progress, sync-completed, and sync-failed events
 * from the Tauri backend and provides sync state for the current host.
 */
export function useOfflineSync() {
  const activeTabId = useConnectionStore((state) => state.activeTabId);
  const {
    isOfflineMode,
    syncStates,
    currentSync,
    triggerSync,
    cancelSync,
  } = useOfflineStore();

  // Set up shared event listeners on mount; released on unmount
  useEffect(() => {
    acquireListeners();
    return () => {
      releaseListeners();
    };
  }, []);

  // The host shown in the active tab ('local' or a remote host id)
  const effectiveHostId = activeTabId;

  // Get sync state for the current host
  const syncState = syncStates.get(effectiveHostId);

  // The persisted store is the sole authority for offline mode.
  const isOffline = isOfflineMode;
  // The native reservation is process-wide, so every start control must
  // reflect the active run regardless of the selected host.
  const isSyncing =
    currentSync?.status === 'starting' || currentSync?.status === 'fetching';

  // Get last sync timestamp for current host
  const lastSyncTime = syncState?.lastSyncTimestamp ?? null;

  // Trigger sync for current host
  const startSync = useCallback(async () => {
    if (effectiveHostId === LOCAL_TAB_ID) {
      throw new Error('Cannot sync local host');
    }
    return triggerSync(effectiveHostId);
  }, [effectiveHostId, triggerSync]);

  // A host switch must not hide the active run's cancellation action.
  const stopSync = useCallback(async () => {
    await cancelSync(currentSync?.hostId ?? effectiveHostId);
  }, [cancelSync, currentSync?.hostId, effectiveHostId]);

  return {
    /** Sync state for the current host */
    syncState,
    /** Whether the app is in explicit offline mode */
    isOffline,
    isSyncing,
    /** Last successful sync timestamp for the current host (null if never synced) */
    lastSyncTime,
    /** Current sync progress event (null if not syncing) */
    currentProgress: currentSync,
    /** Host ID being tracked */
    hostId: effectiveHostId,
    /** Start syncing for the current host */
    startSync,
    /** Cancel the process-wide active sync, if any */
    stopSync,
  };
}

/**
 * Reset listener state for testing purposes.
 * Should only be called in test environments.
 */
export function _resetListenersForTesting() {
  listenerRefCount = 0;
  teardownListeners();
}
