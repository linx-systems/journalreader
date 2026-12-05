import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { useStatistics, REMOTE_NOT_CONNECTED_MESSAGE } from '../useStatistics';
import { LOCAL_TAB_ID, useConnectionStore } from '../../stores/connectionStore';
import { useStatisticsStore } from '../../stores/statisticsStore';
import { useFilterStore } from '../../stores/filterStore';
import type { JournalStatistics } from '../../lib/types';

vi.mock('../../lib/tauri', () => ({
  getStatistics: vi.fn(),
  getRemoteStatistics: vi.fn(),
}));

import { getStatistics, getRemoteStatistics } from '../../lib/tauri';

const mockGetStatistics = vi.mocked(getStatistics);
const mockGetRemoteStatistics = vi.mocked(getRemoteStatistics);

const stats = (totalCount: number): JournalStatistics => ({
  timeseries: [],
  priorityDistribution: [],
  topServices: [],
  totalCount,
  errorRate: 0,
} as unknown as JournalStatistics);

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}

const initialConnectionState = useConnectionStore.getState();
const initialStatisticsState = useStatisticsStore.getState();
const initialFilterState = useFilterStore.getState();

describe('useStatistics', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    useConnectionStore.setState(initialConnectionState, true);
    useStatisticsStore.setState({ ...initialStatisticsState, viewMode: 'statistics' }, true);
    useFilterStore.setState(initialFilterState, true);
    mockGetStatistics.mockResolvedValue(stats(1));
    mockGetRemoteStatistics.mockResolvedValue(stats(2));
  });

  it('uses local statistics on the local tab while a remote host is connected', async () => {
    useConnectionStore.setState({
      activeTabId: LOCAL_TAB_ID,
      connectedHostId: 'host-a',
      connectionStatus: 'connected',
    });

    const { result } = renderHook(() => useStatistics());

    await waitFor(() => expect(result.current.statistics?.totalCount).toBe(1));
    expect(mockGetRemoteStatistics).not.toHaveBeenCalled();
  });

  it('uses remote statistics on the connected remote tab', async () => {
    useConnectionStore.setState({
      openTabs: [LOCAL_TAB_ID, 'host-a'],
      activeTabId: 'host-a',
      connectedHostId: 'host-a',
      connectionStatus: 'connected',
    });

    const { result } = renderHook(() => useStatistics());

    await waitFor(() => expect(result.current.statistics?.totalCount).toBe(2));
    expect(mockGetStatistics).not.toHaveBeenCalled();
  });

  it('shows an error instead of local data on a disconnected remote tab', async () => {
    useStatisticsStore.setState({ statistics: stats(99) });
    useConnectionStore.setState({
      openTabs: [LOCAL_TAB_ID, 'host-b'],
      activeTabId: 'host-b',
      connectedHostId: null,
      connectionStatus: 'disconnected',
    });

    const { result } = renderHook(() => useStatistics());

    await waitFor(() => expect(result.current.error).toBe(REMOTE_NOT_CONNECTED_MESSAGE));
    expect(result.current.statistics).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(mockGetStatistics).not.toHaveBeenCalled();
    expect(mockGetRemoteStatistics).not.toHaveBeenCalled();
  });

  it('ignores an out-of-order response from an older request', async () => {
    const slow = deferred<JournalStatistics>();
    mockGetStatistics.mockReturnValueOnce(slow.promise).mockResolvedValueOnce(stats(20));

    const { result } = renderHook(() => useStatistics());

    act(() => {
      useFilterStore.getState().setFilter({ grepPattern: 'newer' });
    });
    await waitFor(() => expect(result.current.statistics?.totalCount).toBe(20));

    await act(async () => {
      slow.resolve(stats(10));
      await slow.promise;
    });

    expect(result.current.statistics?.totalCount).toBe(20);
    expect(result.current.isLoading).toBe(false);
  });
});
