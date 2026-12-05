import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LogEntryRow } from '../LogEntry';
import type { JournalEntry } from '../../../lib/types';

const entry: JournalEntry = {
  cursor: 's=1',
  realtimeTimestamp: new Date(2024, 0, 2, 13, 4, 5).getTime() * 1000,
  bootId: 'boot-1',
  message: 'Started session',
  priority: 4,
  systemdUnit: 'sshd.service',
  pid: 0,
  uid: 0,
};

afterEach(cleanup);

describe('LogEntryRow', () => {
  it('shows an absolute clock time with the relative time in the title', () => {
    render(
      <LogEntryRow entry={entry} isExpanded={false} isSelected={false} onToggleExpand={() => {}} />
    );
    const time = screen.getByText('13:04:05').closest('time');
    expect(time).not.toBeNull();
    expect(time?.getAttribute('title')).toMatch(/ago\)$/);
    expect(screen.getByText('warning')).toBeTruthy();
  });

  it('lists PID and UID 0 in the details instead of rendering a stray 0', () => {
    render(
      <LogEntryRow entry={entry} isExpanded isSelected={false} onToggleExpand={() => {}} />
    );
    expect(screen.getByText('PID').nextElementSibling?.textContent).toBe('0');
    expect(screen.getByText('UID').nextElementSibling?.textContent).toBe('0');
  });
});
