import { memo, useState, useRef, useEffect } from 'react';
import type { JournalEntry } from '../../lib/types';
import { PRIORITY_LABELS } from '../../lib/types';
import { format, formatDistanceToNow, isSameDay } from 'date-fns';
import { ChevronDown, ChevronRight, Copy, Check, Filter } from 'lucide-react';
import clsx from 'clsx';
import { useFilterStore } from '../../stores/filterStore';
import { ContextMenu } from './ContextMenu';
import { splitByPattern } from '../../lib/textHighlight';

interface LogEntryProps {
  entry: JournalEntry;
  searchPattern?: string;
  isExpanded: boolean;
  isSelected?: boolean;
  onToggleExpand: (cursor: string) => void;
}

function highlightText(text: string, pattern?: string, caseSensitive?: boolean): React.ReactNode {
  const { parts, regex } = splitByPattern(text, pattern, caseSensitive);

  if (!regex) return text;

  // Use match() instead of test() to avoid mutating regex lastIndex state
  return parts.map((part, i) =>
    part.match(regex) ? (
      <mark key={i} className="selection-theme rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

const PRIORITY_CSS_CLASSES: Record<number, string> = {
  0: 'log-emerg priority-bg-emerg',
  1: 'log-alert priority-bg-alert',
  2: 'log-crit priority-bg-crit',
  3: 'log-err priority-bg-err',
  4: 'log-warning priority-bg-warning',
  5: 'log-notice priority-bg-notice',
  6: 'log-info priority-bg-info',
  7: 'log-debug priority-bg-debug',
};

/** Column headings that line up with the grid of {@link LogEntryRow}. */
export function LogColumnHeader({ children }: { children?: React.ReactNode }) {
  return (
    <div className="log-grid items-center px-3 h-9 shrink-0 bg-theme-secondary border-b border-theme text-xs font-medium text-theme-secondary">
      <span aria-hidden="true" />
      <span>Time</span>
      <span>Level</span>
      <span className="log-col-unit">Unit</span>
      <span className="flex items-center justify-between gap-2 min-w-0">
        Message
        {children}
      </span>
    </div>
  );
}

export const LogEntryRow = memo(function LogEntryRow({ entry, searchPattern, isExpanded, isSelected, onToggleExpand }: LogEntryProps) {
  const handleToggle = () => onToggleExpand(entry.cursor);
  const [copied, setCopied] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const caseSensitive = useFilterStore((state) => state.filter.caseSensitive);
  const setFilter = useFilterStore((state) => state.setFilter);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timeout on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const timestamp = new Date(entry.realtimeTimestamp / 1000);
  const clockTime = format(timestamp, 'HH:mm:ss');
  const dayLabel = isSameDay(timestamp, new Date()) ? 'Today' : format(timestamp, 'MMM d');
  const absoluteTime = timestamp.toLocaleString();
  const timeTitle = `${absoluteTime} (${formatDistanceToNow(timestamp, { addSuffix: true })})`;
  const source = entry.systemdUnit || entry.syslogIdentifier;
  const priorityLabel = PRIORITY_LABELS[entry.priority] ?? String(entry.priority);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(entry.message);
    setCopied(true);
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
    }
    copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(entry, null, 2));
  };

  const handleFilterByBootId = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFilter({ bootId: entry.bootId, bootOffset: undefined });
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleFilterByUnit = () => {
    const { filter } = useFilterStore.getState();
    const unitName = entry.systemdUnit || entry.syslogIdentifier;
    if (unitName && !filter.units.includes(unitName)) {
      setFilter({ units: [...filter.units, unitName] });
    }
  };

  const handleExcludeUnit = () => {
    const { filter } = useFilterStore.getState();
    const unitName = entry.systemdUnit || entry.syslogIdentifier;
    if (unitName && !filter.excludedUnits.includes(unitName)) {
      setFilter({ excludedUnits: [...filter.excludedUnits, unitName] });
    }
  };

  const handleFilterByPriority = () => {
    const { filter } = useFilterStore.getState();
    const currentPriorities = filter.priorities || [];
    if (!currentPriorities.includes(entry.priority)) {
      setFilter({ priorities: [...currentPriorities, entry.priority] });
    }
  };

  const handleSearchSimilar = () => {
    // Extract meaningful words from the message (3+ chars, not common words)
    const words = entry.message
      .split(/[\s\[\](){}:=,]+/)
      .filter(word => word.length >= 3)
      .filter(word => !/^(the|and|for|are|but|not|you|all|can|had|her|was|one|our|out)$/i.test(word))
      .slice(0, 3);

    if (words.length > 0) {
      setFilter({ grepPattern: words.join('.*') });
    }
  };

  return (
    <div
      className={clsx(
        'border-b border-theme/60',
        isExpanded ? 'bg-theme-secondary' : 'hover:bg-theme-secondary',
        isSelected && 'bg-accent/10 shadow-[inset_0_0_0_1px] shadow-accent/60'
      )}
      onContextMenu={handleContextMenu}
    >
      <div className="log-grid px-3 py-1.5 cursor-pointer" onClick={handleToggle}>
        <span className="text-theme-secondary self-center" aria-hidden="true">
          {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </span>

        {/* Timestamp */}
        <time
          dateTime={timestamp.toISOString()}
          title={timeTitle}
          className="text-xs text-theme-secondary tabular-nums whitespace-nowrap"
        >
          <span className="log-time-day">{dayLabel} </span>
          <span className="text-theme">{clockTime}</span>
        </time>

        {/* Priority badge */}
        <span
          className={clsx(
            'justify-self-start px-1.5 text-[11px] leading-5 font-medium rounded',
            PRIORITY_CSS_CLASSES[entry.priority] ?? PRIORITY_CSS_CLASSES[7]
          )}
        >
          {priorityLabel}
        </span>

        {/* Unit */}
        <span className="log-col-unit text-xs font-mono text-theme-secondary truncate" title={source}>
          {source || '-'}
        </span>

        {/* Message */}
        <p className="min-w-0 text-[13px] leading-5 font-mono text-theme truncate">
          {highlightText(entry.message, searchPattern, caseSensitive)}
        </p>
      </div>

      {/* Expanded details */}
      {isExpanded && (
        <div className="pl-9 pr-4 pb-3 pt-1 space-y-3 max-h-[320px] overflow-y-auto">
          <div className="relative rounded border border-theme bg-theme p-3 pr-28 font-mono text-[13px] leading-5 whitespace-pre-wrap break-words">
            {highlightText(entry.message, searchPattern, caseSensitive)}
            <button
              onClick={(e) => {
                e.stopPropagation();
                void handleCopy();
              }}
              className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 font-sans text-xs
                         text-theme-secondary hover:text-theme border border-theme rounded
                         bg-theme-secondary transition-colors"
              title="Copy message"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 accent-theme" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>

          {/* Metadata */}
          <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1 text-xs">
            <dt className="text-theme-secondary">Time</dt>
            <dd className="text-theme tabular-nums">{absoluteTime}</dd>
            <dt className="text-theme-secondary">Priority</dt>
            <dd className="text-theme">{priorityLabel} ({entry.priority})</dd>
            {entry.systemdUnit && (
              <>
                <dt className="text-theme-secondary">Unit</dt>
                <dd className="text-theme font-mono">{entry.systemdUnit}</dd>
              </>
            )}
            {entry.syslogIdentifier && (
              <>
                <dt className="text-theme-secondary">Identifier</dt>
                <dd className="text-theme font-mono">{entry.syslogIdentifier}</dd>
              </>
            )}
            {entry.pid !== undefined && entry.pid !== null && (
              <>
                <dt className="text-theme-secondary">PID</dt>
                <dd className="text-theme tabular-nums">{entry.pid}</dd>
              </>
            )}
            {entry.uid !== undefined && entry.uid !== null && (
              <>
                <dt className="text-theme-secondary">UID</dt>
                <dd className="text-theme tabular-nums">{entry.uid}</dd>
              </>
            )}
            {entry.hostname && (
              <>
                <dt className="text-theme-secondary">Host</dt>
                <dd className="text-theme font-mono">{entry.hostname}</dd>
              </>
            )}
            {entry.exe && (
              <>
                <dt className="text-theme-secondary">Executable</dt>
                <dd className="text-theme font-mono break-all">{entry.exe}</dd>
              </>
            )}
            {entry.cmdline && (
              <>
                <dt className="text-theme-secondary">Command</dt>
                <dd className="text-theme font-mono break-all">{entry.cmdline}</dd>
              </>
            )}
            <dt className="text-theme-secondary self-center">Boot ID</dt>
            <dd className="flex items-center gap-2 min-w-0">
              <span className="text-theme font-mono break-all">{entry.bootId}</span>
              <button
                onClick={handleFilterByBootId}
                className="flex shrink-0 items-center gap-1 px-1.5 py-0.5 text-xs text-theme-secondary
                           hover:text-theme border border-theme rounded transition-colors"
                title="Show only entries from this boot"
              >
                <Filter className="h-3 w-3" />
                Filter
              </button>
            </dd>
          </dl>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          entry={entry}
          onClose={() => setContextMenu(null)}
          onCopyMessage={handleCopy}
          onCopyJson={handleCopyJson}
          onFilterByUnit={handleFilterByUnit}
          onExcludeUnit={handleExcludeUnit}
          onFilterByPriority={handleFilterByPriority}
          onSearchSimilar={handleSearchSimilar}
        />
      )}
    </div>
  );
}, (prev, next) => {
  // Compare all value props that affect rendering.
  // Note: onToggleExpand is excluded because parent components (LogViewer, PanelLogViewer)
  // wrap it with useCallback, ensuring stable references.
  // Note: caseSensitive is accessed via useFilterStore() hook inside the component,
  // so store changes trigger re-renders via subscription, not props.
  return prev.entry.cursor === next.entry.cursor
    && prev.isExpanded === next.isExpanded
    && prev.isSelected === next.isSelected
    && prev.searchPattern === next.searchPattern;
});
