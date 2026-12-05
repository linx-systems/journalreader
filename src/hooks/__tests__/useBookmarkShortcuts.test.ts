import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { cleanup, renderHook } from '@testing-library/react';
import { useBookmarkShortcuts } from '../useBookmarkShortcuts';
import { useBookmarkStore } from '../../stores/bookmarkStore';
import { useFilterStore } from '../../stores/filterStore';
import { DEFAULT_FILTER } from '../../lib/types';

describe('useBookmarkShortcuts', () => {
  beforeEach(() => {
    useFilterStore.getState().resetFilter();
    const store = useBookmarkStore.getState();
    store.bookmarks.forEach((b) => store.deleteBookmark(b.id));
  });

  afterEach(() => {
    cleanup();
  });

  it('applies a persisted bookmark without leaking current filter values', () => {
    // JSON persistence drops undefined keys (since, until, grepPattern ...)
    const persistedFilters = JSON.parse(JSON.stringify({
      ...DEFAULT_FILTER,
      units: ['nginx.service'],
      since: undefined,
      until: undefined,
    }));
    useBookmarkStore.getState().addBookmark('nginx', persistedFilters);
    useFilterStore.getState().setFilter({
      since: '1 hour ago',
      until: 'now',
      grepPattern: 'stale',
      bootOffset: -1,
      priorities: [3],
    });

    renderHook(() => useBookmarkShortcuts());
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', ctrlKey: true }));

    const { filter } = useFilterStore.getState();
    expect(filter.units).toEqual(['nginx.service']);
    expect(filter.since).toBeUndefined();
    expect(filter.until).toBeUndefined();
    expect(filter.grepPattern).toBeUndefined();
    expect(filter.bootOffset).toBeUndefined();
    expect(filter.priorities).toBeUndefined();
  });

  it('does not load a bookmark while typing in a contenteditable element', () => {
    useBookmarkStore.getState().addBookmark('nginx', { units: ['nginx.service'] });
    renderHook(() => useBookmarkShortcuts());

    const editable = document.createElement('div');
    editable.setAttribute('contenteditable', 'true');
    document.body.appendChild(editable);
    editable.dispatchEvent(new KeyboardEvent('keydown', { key: '1', ctrlKey: true, bubbles: true }));
    editable.remove();

    expect(useFilterStore.getState().filter.units).toEqual([]);
  });
});
