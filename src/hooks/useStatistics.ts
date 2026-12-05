import { useCallback, useEffect, useRef } from 'react';
import { useFilterStore } from '../stores/filterStore';
import { useStatisticsStore } from '../stores/statisticsStore';
import { getStatistics, getRemoteStatistics } from '../lib/tauri';
import { computeGranularityMs } from '../lib/statistics';
import { useActiveJournalSource } from './useUnits';

export const REMOTE_NOT_CONNECTED_MESSAGE =
  'This host is not connected. Connect to it to view statistics.';

export function useStatistics() {
  const { filter } = useFilterStore();
  const {
    viewMode,
    granularity,
    statistics,
    isLoading,
    error,
    setStatistics,
    setLoading,
    setError,
  } = useStatisticsStore();

  const source = useActiveJournalSource();
  // Only the newest request may update the store
  const requestIdRef = useRef(0);

  const fetchStatistics = useCallback(async () => {
    if (viewMode !== 'statistics') return;

    const requestId = ++requestIdRef.current;
    const isCurrent = () => requestId === requestIdRef.current;

    // A remote tab that is not connected must not show local statistics
    if (source === 'unavailable') {
      setStatistics(null);
      setError(REMOTE_NOT_CONNECTED_MESSAGE);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const granularityMs = computeGranularityMs(
        granularity,
        filter.since,
        filter.until
      );

      const request = {
        units: filter.units,
        excludedUnits: filter.excludedUnits,
        priorities: filter.priorities,
        since: filter.since,
        until: filter.until,
        grepPattern: filter.grepPattern,
        caseSensitive: filter.caseSensitive,
        bootId: filter.bootId,
        bootOffset: filter.bootOffset,
        identifier: filter.identifier,
        granularityMs,
      };

      const result = source === 'remote'
        ? await getRemoteStatistics(request)
        : await getStatistics(request);

      if (!isCurrent()) return;
      setStatistics(result);
    } catch (err) {
      if (!isCurrent()) return;
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [
    filter,
    viewMode,
    granularity,
    source,
    setStatistics,
    setLoading,
    setError,
  ]);

  useEffect(() => {
    if (viewMode === 'statistics') {
      fetchStatistics();
    }
    return () => {
      // Invalidate in-flight requests made with the previous parameters; a
      // following fetch sets loading again
      requestIdRef.current += 1;
      setLoading(false);
    };
  }, [viewMode, fetchStatistics, setLoading]);

  return {
    statistics,
    isLoading,
    error,
    refresh: fetchStatistics,
  };
}
