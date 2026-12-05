/**
 * Helpers for deciding whether a global keyboard shortcut should handle an event.
 */

const EDITABLE_SELECTOR = [
  'input',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
].join(', ');

const INTERACTIVE_SELECTOR = [
  EDITABLE_SELECTOR,
  'button',
  'a',
  '[role="menu"]',
].join(', ');

function closestMatch(target: EventTarget | null, selector: string): boolean {
  if (!target || typeof (target as Element).closest !== 'function') return false;
  return (target as Element).closest(selector) !== null;
}

/**
 * True when the target is (or is inside) a text-editing control:
 * input, textarea, select or a contenteditable element.
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  return closestMatch(target, EDITABLE_SELECTOR);
}

/**
 * True when the target is (or is inside) an element that handles plain keys,
 * Enter or Space itself: editable controls, buttons, links and menus.
 * Plain single-key shortcuts must not fire on these targets.
 */
export function isInteractiveTarget(target: EventTarget | null): boolean {
  return closestMatch(target, INTERACTIVE_SELECTOR);
}
