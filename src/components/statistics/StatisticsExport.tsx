import { Download, Image } from 'lucide-react';
import type { JournalStatistics } from '../../lib/types';
import { logError } from '../../lib/errorLogger';
import { serializeCsvDocument, type CsvCell } from '../../lib/csv';
import { fileNameFromPath, saveBinaryFile, saveTextFile } from '../../lib/fileExport';

export interface ExportResult {
  type: 'success' | 'error';
  message: string;
}

interface StatisticsExportProps {
  statistics: JournalStatistics;
  chartsRef: React.RefObject<HTMLDivElement | null>;
  onExportComplete?: (result: ExportResult) => void;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Could not encode chart image'));
        return;
      }
      blob.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)), reject);
    }, 'image/png');
  });
}

export function StatisticsExport({
  statistics,
  chartsRef,
  onExportComplete,
}: StatisticsExportProps) {
  const exportCSV = async () => {
    const rows: CsvCell[][] = [
      ['# Journal Statistics Export'],
      ['# Generated', new Date().toISOString()],
      ['# Total Entries', statistics.totalCount],
      ['# Error Rate', `${statistics.errorRate.toFixed(2)}%`],
      [],
      ['## Time Series Data'],
      ['Timestamp', 'Count', 'Errors', 'Warnings'],
      ...statistics.timeseries.map((point): CsvCell[] => [
        new Date(point.timestamp).toISOString(),
        point.count,
        point.errorCount,
        point.warningCount,
      ]),
      [],
      ['## Priority Distribution'],
      ['Priority', 'Label', 'Count'],
      ...statistics.priorityDistribution.map((priority): CsvCell[] => [
        priority.priority,
        priority.label,
        priority.count,
      ]),
      [],
      ['## Top Services'],
      ['Service', 'Count'],
      ...statistics.topServices.map((service): CsvCell[] => [
        service.service,
        service.count,
      ]),
    ];

    const filename = `journal-statistics-${new Date().toISOString().slice(0, 10)}.csv`;
    try {
      const filePath = await saveTextFile(
        { defaultPath: filename, filterName: 'CSV Files', extension: 'csv' },
        serializeCsvDocument(rows),
      );
      // User cancelled the save dialog
      if (!filePath) return;
      onExportComplete?.({ type: 'success', message: `Saved "${fileNameFromPath(filePath)}"` });
    } catch (err) {
      logError(err, { component: 'StatisticsExport', action: 'exportCSV' });
      onExportComplete?.({ type: 'error', message: `Export failed: ${errorMessage(err)}` });
    }
  };

  const exportImage = async () => {
    if (!chartsRef.current) return;

    const target = chartsRef.current;
    const scrollParent = target.parentElement;
    const originalOverflow = scrollParent?.style.overflow;
    const originalHeight = scrollParent?.style.height;

    const restoreLayout = () => {
      if (scrollParent) {
        scrollParent.style.overflow = originalOverflow || '';
        scrollParent.style.height = originalHeight || '';
      }
    };

    try {
      let canvas: HTMLCanvasElement;
      try {
        // Temporarily modify layout for full capture
        if (scrollParent) {
          scrollParent.style.overflow = 'visible';
          scrollParent.style.height = 'auto';
        }

        const html2canvas = (await import('html2canvas')).default;

        // Get computed background color for the theme
        const bgColor = getComputedStyle(document.documentElement)
          .getPropertyValue('--color-bg-secondary')
          .trim() || '#1f2937';

        canvas = await html2canvas(target, {
          backgroundColor: bgColor,
          scale: 2,
          useCORS: true,
          logging: false,
        });
      } finally {
        // Restore original layout
        restoreLayout();
      }

      const data = await canvasToPngBytes(canvas);
      const filename = `journal-statistics-${new Date().toISOString().slice(0, 10)}.png`;
      const filePath = await saveBinaryFile(
        { defaultPath: filename, filterName: 'PNG Images', extension: 'png' },
        data,
      );
      // User cancelled the save dialog
      if (!filePath) return;
      onExportComplete?.({ type: 'success', message: `Saved "${fileNameFromPath(filePath)}"` });
    } catch (err) {
      logError(err, { component: 'StatisticsExport', action: 'exportImage' });
      onExportComplete?.({ type: 'error', message: `Export failed: ${errorMessage(err)}` });
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={exportCSV}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium
                   text-theme bg-theme border border-theme rounded-lg
                   hover:bg-theme-secondary transition-colors"
        title="Export as CSV"
      >
        <Download className="h-4 w-4" />
        CSV
      </button>
      <button
        onClick={exportImage}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium
                   text-theme bg-theme border border-theme rounded-lg
                   hover:bg-theme-secondary transition-colors"
        title="Export as PNG image"
      >
        <Image className="h-4 w-4" />
        PNG
      </button>
    </div>
  );
}
