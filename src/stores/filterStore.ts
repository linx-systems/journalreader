import { create } from 'zustand';
import type { JournalFilter, JournalEntry } from '../lib/types';
import { DEFAULT_FILTER } from '../lib/types';

/**
 * Every JournalFilter key. Typed as a record so adding a key to JournalFilter
 * without listing it here is a compile error.
 */
const FILTER_KEY_MAP: Record<keyof JournalFilter, true> = {
  units: true,
  excludedUnits: true,
  priorities: true,
  since: true,
  until: true,
  grepPattern: true,
  caseSensitive: true,
  bootId: true,
  bootOffset: true,
  identifier: true,
  limit: true,
  reverse: true,
  afterCursor: true,
};

export const FILTER_KEYS = Object.keys(FILTER_KEY_MAP) as (keyof JournalFilter)[];

/**
 * Build a complete filter from a partial preset (quick filter, bookmark).
 * Every key is set explicitly: keys present in the preset win, all other keys
 * fall back to `base` (DEFAULT_FILTER by default), including optional keys
 * that are undefined there. This prevents values from the current filter
 * leaking into the result, e.g. when JSON persistence dropped undefined keys.
 */
export function buildFilterFromPreset(
  preset: Partial<JournalFilter>,
  base: JournalFilter = DEFAULT_FILTER,
): JournalFilter {
  const result: Record<string, unknown> = {};
  for (const key of FILTER_KEYS) {
    const value = Object.prototype.hasOwnProperty.call(preset, key) ? preset[key] : base[key];
    result[key] = Array.isArray(value) ? [...value] : value;
  }
  return result as unknown as JournalFilter;
}

interface FilterState {
  filter: JournalFilter;
  entries: JournalEntry[];
  resultGeneration: number;
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  cursorEnd: string | null;
  // Follow mode state
  isFollowing: boolean;
  isFollowPaused: boolean;

  // Actions
  setFilter: (filter: Partial<JournalFilter>) => void;
  /** Replace the whole filter with a preset; unspecified keys reset to `base` */
  applyFilterPreset: (preset: Partial<JournalFilter>, base?: JournalFilter) => void;
  resetFilter: () => void;
  setEntries: (entries: JournalEntry[]) => void;
  appendEntries: (entries: JournalEntry[]) => void;
  prependEntries: (entries: JournalEntry[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setHasMore: (hasMore: boolean) => void;
  setCursorEnd: (cursor: string | null) => void;
  setFollowing: (following: boolean) => void;
  setFollowPaused: (paused: boolean) => void;
}

export const useFilterStore = create<FilterState>((set, get) => ({
  filter: { ...DEFAULT_FILTER, since: '15 minutes ago' },
  entries: [],
  resultGeneration: 0,
  isLoading: false,
  error: null,
  hasMore: false,
  cursorEnd: null,
  isFollowing: false,
  isFollowPaused: false,

  setFilter: (newFilter) =>
    set((state) => {
      const updatedFilter = { ...state.filter, ...newFilter };

      // When in follow mode and priorities change, filter out entries that don't match
      let filteredEntries = state.entries;
      if (state.isFollowing && newFilter.priorities !== undefined) {
        const validPriorities = new Set(newFilter.priorities);
        // If priorities array is empty or undefined, keep all entries
        if (newFilter.priorities.length > 0) {
          filteredEntries = state.entries.filter(entry =>
            validPriorities.has(entry.priority)
          );
        }
      } else if (!state.isFollowing) {
        // Not in follow mode - clear entries as before
        filteredEntries = [];
      }

      return {
        filter: updatedFilter,
        entries: filteredEntries,
        cursorEnd: state.isFollowing ? state.cursorEnd : null,
        hasMore: state.isFollowing ? state.hasMore : false,
      };
    }),

  applyFilterPreset: (preset, base) =>
    get().setFilter(buildFilterFromPreset(preset, base)),

  resetFilter: () =>
    set({
      filter: { ...DEFAULT_FILTER, since: '15 minutes ago' },
      entries: [],
      cursorEnd: null,
      hasMore: false,
      error: null,
    }),

  setEntries: (entries) => set((state) => ({
    entries,
    resultGeneration: state.resultGeneration + 1,
  })),

  appendEntries: (newEntries) =>
    set((state) => {
      const cursors = new Set(state.entries.map((entry) => entry.cursor));
      const accepted = newEntries.filter((entry) => {
        if (cursors.has(entry.cursor)) return false;
        cursors.add(entry.cursor);
        return true;
      });

      return accepted.length > 0
        ? { entries: [...state.entries, ...accepted] }
        : state;
    }),

  // Add new entries for follow mode - respects sort order
  // For newest-first (reverse: true): prepend entries (new at top)
  // For oldest-first (reverse: false): append entries (new at bottom)
  // Deduplicate by cursor and filter by current priority settings
  prependEntries: (newEntries) =>
    set((state) => {
      const acceptedCursors = new Set(state.entries.map((entry) => entry.cursor));
      const validPriorities = state.filter.priorities?.length
        ? new Set(state.filter.priorities)
        : null;
      const accepted = newEntries.filter((entry) => {
        if (acceptedCursors.has(entry.cursor)) return false;
        if (validPriorities && !validPriorities.has(entry.priority)) return false;
        acceptedCursors.add(entry.cursor);
        return true;
      });

      if (accepted.length === 0) return state;

      if (state.filter.reverse !== false) {
        return {
          entries: [...accepted.reverse(), ...state.entries],
        };
      }

      return {
        entries: [...state.entries, ...accepted],
      };
    }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  setHasMore: (hasMore) => set({ hasMore }),

  setCursorEnd: (cursorEnd) => set({ cursorEnd }),

  setFollowing: (isFollowing) => set({ isFollowing }),

  setFollowPaused: (isFollowPaused) => set({ isFollowPaused }),
}));
