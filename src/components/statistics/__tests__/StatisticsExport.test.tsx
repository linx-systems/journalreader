import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { save } from '@tauri-apps/plugin-dialog';
import { writeFile, writeTextFile } from '@tauri-apps/plugin-fs';
import { StatisticsExport } from '../StatisticsExport';
import type { JournalStatistics } from '../../../lib/types';

vi.mock('@tauri-apps/plugin-dialog', () => ({ save: vi.fn() }));
vi.mock('@tauri-apps/plugin-fs', () => ({ writeFile: vi.fn(), writeTextFile: vi.fn() }));
vi.mock('../../../lib/errorLogger', () => ({ logError: vi.fn() }));

const html2canvasMock = vi.hoisted(() => vi.fn());
vi.mock('html2canvas', () => ({ default: html2canvasMock }));

// jsdom's Blob has no arrayBuffer(); the webview's does
function pngBlob(bytes: Uint8Array): Blob {
  return { arrayBuffer: async () => bytes.slice().buffer } as unknown as Blob;
}

const statistics: JournalStatistics = {
  timeseries: [{ timestamp: 0, count: 2, errorCount: 1, warningCount: 0 }],
  priorityDistribution: [{ priority: 3, label: 'err', count: 1 }],
  topServices: [{ service: 'sshd.service', count: 2 }],
  totalCount: 2,
  errorRate: 50,
};

function renderExport() {
  const onExportComplete = vi.fn();
  const chartsRef = createRef<HTMLDivElement>();
  render(
    <div>
      <div ref={chartsRef} />
      <StatisticsExport statistics={statistics} chartsRef={chartsRef} onExportComplete={onExportComplete} />
    </div>,
  );
  return { onExportComplete };
}

describe('StatisticsExport', () => {
  beforeEach(() => {
    vi.mocked(save).mockReset();
    vi.mocked(writeTextFile).mockReset();
    vi.mocked(writeFile).mockReset();
    html2canvasMock.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it('reports CSV success only after the file was written', async () => {
    vi.mocked(save).mockResolvedValue('/home/user/stats.csv');
    let finishWrite: () => void = () => undefined;
    vi.mocked(writeTextFile).mockImplementation(
      () => new Promise<void>((resolve) => { finishWrite = resolve; }),
    );
    const { onExportComplete } = renderExport();

    fireEvent.click(screen.getByTitle('Export as CSV'));
    await waitFor(() => expect(writeTextFile).toHaveBeenCalledOnce());
    expect(vi.mocked(writeTextFile).mock.calls[0][0]).toBe('/home/user/stats.csv');
    expect(vi.mocked(writeTextFile).mock.calls[0][1]).toContain('sshd.service');
    expect(onExportComplete).not.toHaveBeenCalled();

    finishWrite();
    await waitFor(() =>
      expect(onExportComplete).toHaveBeenCalledWith({ type: 'success', message: 'Saved "stats.csv"' }),
    );
  });

  it('reports an error when the CSV write fails', async () => {
    vi.mocked(save).mockResolvedValue('/home/user/stats.csv');
    vi.mocked(writeTextFile).mockRejectedValue(new Error('forbidden path'));
    const { onExportComplete } = renderExport();

    fireEvent.click(screen.getByTitle('Export as CSV'));

    await waitFor(() =>
      expect(onExportComplete).toHaveBeenCalledWith({ type: 'error', message: 'Export failed: forbidden path' }),
    );
    expect(onExportComplete).toHaveBeenCalledOnce();
  });

  it('does nothing when the save dialog is cancelled', async () => {
    vi.mocked(save).mockResolvedValue(null);
    const { onExportComplete } = renderExport();

    fireEvent.click(screen.getByTitle('Export as CSV'));

    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    await Promise.resolve();
    expect(writeTextFile).not.toHaveBeenCalled();
    expect(onExportComplete).not.toHaveBeenCalled();
  });

  it('writes the PNG through plugin-fs and reports success after the write', async () => {
    const bytes = new Uint8Array([137, 80, 78, 71]);
    html2canvasMock.mockResolvedValue({
      toBlob: (callback: (blob: Blob | null) => void) => callback(pngBlob(bytes)),
    });
    vi.mocked(save).mockResolvedValue('/home/user/chart.png');
    vi.mocked(writeFile).mockResolvedValue(undefined);
    const { onExportComplete } = renderExport();

    fireEvent.click(screen.getByTitle('Export as PNG image'));

    await waitFor(() =>
      expect(onExportComplete).toHaveBeenCalledWith({ type: 'success', message: 'Saved "chart.png"' }),
    );
    expect(writeFile).toHaveBeenCalledOnce();
    expect(vi.mocked(writeFile).mock.calls[0][0]).toBe('/home/user/chart.png');
    expect(Array.from(vi.mocked(writeFile).mock.calls[0][1] as Uint8Array)).toEqual(Array.from(bytes));
  });

  it('reports an error when the PNG write fails', async () => {
    html2canvasMock.mockResolvedValue({
      toBlob: (callback: (blob: Blob | null) => void) => callback(pngBlob(new Uint8Array([1]))),
    });
    vi.mocked(save).mockResolvedValue('/home/user/chart.png');
    vi.mocked(writeFile).mockRejectedValue(new Error('not allowed'));
    const { onExportComplete } = renderExport();

    fireEvent.click(screen.getByTitle('Export as PNG image'));

    await waitFor(() =>
      expect(onExportComplete).toHaveBeenCalledWith({ type: 'error', message: 'Export failed: not allowed' }),
    );
  });
});
