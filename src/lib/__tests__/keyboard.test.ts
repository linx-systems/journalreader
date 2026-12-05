import { describe, it, expect } from 'vitest';
import { isEditableTarget, isInteractiveTarget } from '../keyboard';

function el(html: string): Element {
  const container = document.createElement('div');
  container.innerHTML = html;
  return container.querySelector('[data-target]') ?? container.firstElementChild!;
}

describe('keyboard target helpers', () => {
  it.each([
    '<input data-target />',
    '<textarea data-target></textarea>',
    '<select data-target></select>',
    '<button><span data-target>x</span></button>',
    '<a href="#"><span data-target>x</span></a>',
    '<div contenteditable="true"><p data-target>x</p></div>',
    '<div role="menu"><div data-target>item</div></div>',
  ])('treats %s as interactive', (html) => {
    expect(isInteractiveTarget(el(html))).toBe(true);
  });

  it('does not treat plain elements or non-elements as interactive', () => {
    expect(isInteractiveTarget(el('<div data-target>row</div>'))).toBe(false);
    expect(isInteractiveTarget(el('<div contenteditable="false"><span data-target>x</span></div>'))).toBe(false);
    expect(isInteractiveTarget(window)).toBe(false);
    expect(isInteractiveTarget(null)).toBe(false);
  });

  it('only treats text-editing controls as editable', () => {
    expect(isEditableTarget(el('<input data-target />'))).toBe(true);
    expect(isEditableTarget(el('<div contenteditable><span data-target>x</span></div>'))).toBe(true);
    expect(isEditableTarget(el('<button data-target>x</button>'))).toBe(false);
  });
});
