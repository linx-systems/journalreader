import { describe, expect, it } from 'vitest';
import { generateExportData, getPriorityLabel } from '../LogExport';
import { DEFAULT_FILTER, type JournalEntry } from '../../../lib/types';

const entry = (priority: number): JournalEntry => ({
  cursor: `c${priority}`,
  realtimeTimestamp: 1_700_000_000_000_000,
  bootId: 'boot',
  message: `message ${priority}`,
  priority,
});

describe('getPriorityLabel', () => {
  it('returns the journald label for known priorities', () => {
    expect(getPriorityLabel(3)).toBe('err');
  });

  it('falls back to a numeric label for priorities outside 0-7', () => {
    expect(getPriorityLabel(8)).toBe('priority 8');
    expect(getPriorityLabel(-1)).toBe('priority -1');
  });
});

describe('generateExportData with unknown priorities', () => {
  it('labels priority 8 in JSON exports', () => {
    const data = JSON.parse(generateExportData([entry(8)], DEFAULT_FILTER, 'json'));
    expect(data.entries[0].priorityLabel).toBe('priority 8');
  });

  it('labels priority 8 in CSV exports', () => {
    const csv = generateExportData([entry(8)], DEFAULT_FILTER, 'csv');
    expect(csv).toContain('priority 8');
    expect(csv).not.toContain('undefined');
  });

  it('labels priority 8 in text exports without throwing', () => {
    const text = generateExportData([entry(8)], DEFAULT_FILTER, 'text');
    expect(text).toContain('PRIORITY 8');
    expect(text).toContain('message 8');
  });
});
