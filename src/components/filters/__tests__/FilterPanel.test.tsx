import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { save } from '@tauri-apps/plugin-dialog';
import { writeTextFile } from '@tauri-apps/plugin-fs';
import { FilterPanel } from '../FilterPanel';

vi.mock('@tauri-apps/plugin-dialog', () => ({ save: vi.fn() }));
vi.mock('@tauri-apps/plugin-fs', () => ({ writeFile: vi.fn(), writeTextFile: vi.fn() }));
vi.mock('../../../lib/errorLogger', () => ({ logError: vi.fn() }));

// Only the bookmark export path is under test here
vi.mock('../QuickFilters', () => ({ QuickFilters: () => null }));
vi.mock('../SearchBar', () => ({ SearchBar: () => null }));
vi.mock('../TimeRangePicker', () => ({ TimeRangePicker: () => null }));
vi.mock('../BootSelector', () => ({ BootSelector: () => null }));
vi.mock('../PriorityFilter', () => ({ PriorityFilter: () => null }));
vi.mock('../UnitSelector', () => ({ UnitSelector: () => null }));
vi.mock('../../bookmarks', () => ({
  BookmarkList: ({ onExport }: { onExport: () => void }) => (
    <button onClick={onExport}>Export bookmarks</button>
  ),
  SaveFilterDialog: () => null,
}));

describe('FilterPanel bookmark export', () => {
  beforeEach(() => {
    vi.mocked(save).mockReset();
    vi.mocked(writeTextFile).mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it('writes the bookmarks through plugin-fs and shows success only after the write', async () => {
    vi.mocked(save).mockResolvedValue('/home/user/bookmarks.json');
    let finishWrite: () => void = () => undefined;
    vi.mocked(writeTextFile).mockImplementation(
      () => new Promise<void>((resolve) => { finishWrite = resolve; }),
    );
    render(<FilterPanel />);

    fireEvent.click(screen.getByRole('button', { name: 'Export bookmarks' }));
    await waitFor(() => expect(writeTextFile).toHaveBeenCalledOnce());
    expect(vi.mocked(writeTextFile).mock.calls[0][0]).toBe('/home/user/bookmarks.json');
    expect(screen.queryByText('Saved "bookmarks.json"')).not.toBeInTheDocument();

    finishWrite();
    expect(await screen.findByText('Saved "bookmarks.json"')).toBeInTheDocument();
  });

  it('shows an error when the write fails', async () => {
    vi.mocked(save).mockResolvedValue('/home/user/bookmarks.json');
    vi.mocked(writeTextFile).mockRejectedValue(new Error('denied'));
    render(<FilterPanel />);

    fireEvent.click(screen.getByRole('button', { name: 'Export bookmarks' }));

    expect(await screen.findByText('Export failed: denied')).toBeInTheDocument();
    expect(screen.queryByText(/Saved/)).not.toBeInTheDocument();
  });

  it('shows nothing when the save dialog is cancelled', async () => {
    vi.mocked(save).mockResolvedValue(null);
    render(<FilterPanel />);

    fireEvent.click(screen.getByRole('button', { name: 'Export bookmarks' }));

    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    expect(writeTextFile).not.toHaveBeenCalled();
    expect(screen.queryByText(/Saved|Export failed/)).not.toBeInTheDocument();
  });
});
