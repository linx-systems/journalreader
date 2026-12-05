import { useEffect } from 'react';
import { useBookmarkStore } from '../stores/bookmarkStore';
import { useFilterStore } from '../stores/filterStore';
import { isModalOpen } from '../components/ui/ModalDialog';
import { isEditableTarget } from '../lib/keyboard';

/**
 * Hook that enables keyboard shortcuts for quick-loading bookmarks.
 * Ctrl+1 through Ctrl+9 will load the corresponding bookmark.
 */
export function useBookmarkShortcuts() {
  const { bookmarks, setActiveBookmark, markAsUsed } = useBookmarkStore();
  const { applyFilterPreset } = useFilterStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen()) return;
      // Don't trigger if user is typing in an input field
      if (isEditableTarget(e.target)) {
        return;
      }

      // Check for Ctrl+1 through Ctrl+9
      if (e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 9) {
          const bookmarkIndex = num - 1;
          const bookmark = bookmarks[bookmarkIndex];

          if (bookmark) {
            e.preventDefault();

            // Apply the bookmark's filters; keys missing from the bookmark (e.g. dropped
            // by JSON persistence) reset to defaults instead of keeping current values
            applyFilterPreset(bookmark.filters);
            setActiveBookmark(bookmark.id);
            markAsUsed(bookmark.id);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bookmarks, applyFilterPreset, setActiveBookmark, markAsUsed]);
}
