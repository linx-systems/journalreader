import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Toolbar } from '../Toolbar';

vi.mock('../../hosts/TabBar', () => ({ TabBar: () => null }));
vi.mock('../LayoutSelector', () => ({ LayoutSelector: () => null }));
vi.mock('../../../hooks/useOfflineSync', () => ({
  useOfflineSync: () => ({ isSyncing: false }),
}));

function press(key: string, init: KeyboardEventInit = {}, target: EventTarget = window) {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
}

describe('Toolbar follow shortcut', () => {
  afterEach(() => {
    cleanup();
  });

  function renderToolbar() {
    const onToggleFollow = vi.fn();
    render(<Toolbar onRefresh={vi.fn()} onToggleFollow={onToggleFollow} followAvailable />);
    return onToggleFollow;
  }

  it('toggles follow on plain f', () => {
    const onToggleFollow = renderToolbar();
    press('f');
    expect(onToggleFollow).toHaveBeenCalledOnce();
  });

  it.each([
    [{ ctrlKey: true }],
    [{ metaKey: true }],
    [{ altKey: true }],
  ])('ignores f with modifier %o (Ctrl+F focuses search)', (init) => {
    const onToggleFollow = renderToolbar();
    press('f', init);
    expect(onToggleFollow).not.toHaveBeenCalled();
  });

  it('ignores f while a button has focus', () => {
    const onToggleFollow = renderToolbar();
    const button = document.createElement('button');
    document.body.appendChild(button);
    press('f', {}, button);
    button.remove();
    expect(onToggleFollow).not.toHaveBeenCalled();
  });
});
