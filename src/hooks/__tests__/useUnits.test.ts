import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { useUnits, useBoots } from '../useUnits';
import { LOCAL_TAB_ID, useConnectionStore } from '../../stores/connectionStore';
import type { BootInfo, SystemUnit } from '../../lib/types';

vi.mock('../../lib/tauri', () => ({
  listUnits: vi.fn(),
  listBoots: vi.fn(),
  listRemoteUnits: vi.fn(),
  listRemoteBoots: vi.fn(),
}));

import { listUnits, listBoots, listRemoteUnits, listRemoteBoots } from '../../lib/tauri';

const mockListUnits = vi.mocked(listUnits);
const mockListBoots = vi.mocked(listBoots);
const mockListRemoteUnits = vi.mocked(listRemoteUnits);
const mockListRemoteBoots = vi.mocked(listRemoteBoots);

const unit = (name: string): SystemUnit => ({ name } as SystemUnit);
const boot = (bootId: string): BootInfo => ({ bootId } as BootInfo);

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}

const initialConnectionState = useConnectionStore.getState();

describe('useUnits / useBoots source selection', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    useConnectionStore.setState(initialConnectionState, true);
    mockListUnits.mockResolvedValue([unit('local.service')]);
    mockListRemoteUnits.mockResolvedValue([unit('remote.service')]);
    mockListBoots.mockResolvedValue([boot('local-boot')]);
    mockListRemoteBoots.mockResolvedValue([boot('remote-boot')]);
  });

  it('reads local units on the local tab even while a remote host is connected', async () => {
    useConnectionStore.setState({
      activeTabId: LOCAL_TAB_ID,
      connectedHostId: 'host-a',
      connectionStatus: 'connected',
    });

    const { result } = renderHook(() => useUnits());

    await waitFor(() => expect(result.current.units).toEqual([unit('local.service')]));
    expect(mockListRemoteUnits).not.toHaveBeenCalled();
  });

  it('reads remote boots on the connected remote tab', async () => {
    useConnectionStore.setState({
      openTabs: [LOCAL_TAB_ID, 'host-a'],
      activeTabId: 'host-a',
      connectedHostId: 'host-a',
      connectionStatus: 'connected',
    });

    const { result } = renderHook(() => useBoots());

    await waitFor(() => expect(result.current.boots).toEqual([boot('remote-boot')]));
    expect(mockListBoots).not.toHaveBeenCalled();
  });

  it('shows no local data on a remote tab that is not connected', async () => {
    useConnectionStore.setState({
      openTabs: [LOCAL_TAB_ID, 'host-b'],
      activeTabId: 'host-b',
      connectedHostId: 'host-a',
      connectionStatus: 'connected',
    });

    const { result } = renderHook(() => useUnits());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.units).toEqual([]);
    expect(mockListUnits).not.toHaveBeenCalled();
    expect(mockListRemoteUnits).not.toHaveBeenCalled();
  });

  it('ignores a stale response that resolves after a newer one', async () => {
    const slowLocal = deferred<SystemUnit[]>();
    mockListUnits.mockReturnValueOnce(slowLocal.promise);
    useConnectionStore.setState({
      openTabs: [LOCAL_TAB_ID, 'host-a'],
      activeTabId: LOCAL_TAB_ID,
      connectedHostId: 'host-a',
      connectionStatus: 'connected',
    });

    const { result } = renderHook(() => useUnits());

    act(() => {
      useConnectionStore.setState({ activeTabId: 'host-a' });
    });
    await waitFor(() => expect(result.current.units).toEqual([unit('remote.service')]));

    await act(async () => {
      slowLocal.resolve([unit('stale.service')]);
      await slowLocal.promise;
    });

    expect(result.current.units).toEqual([unit('remote.service')]);
    expect(result.current.isLoading).toBe(false);
  });
});
