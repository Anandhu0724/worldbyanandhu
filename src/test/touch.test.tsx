import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TouchControls } from '@/components/game/Touch';
import { input } from '@/game/input';
import { store } from '@/game/store';

vi.mock('@/game/audio', () => ({ audio: { init: vi.fn() } }));

beforeEach(() => {
  input.held.clear(); input.pressed.clear(); input.order = [];
  store.set({ modal: null, dialogue: null });
  window.PointerEvent = MouseEvent as typeof PointerEvent;
  HTMLElement.prototype.setPointerCapture = vi.fn();
});
afterEach(cleanup);

function pressRight() {
  const pad = screen.getByLabelText('Direction pad');
  vi.spyOn(pad, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 144, height: 144 } as DOMRect);
  fireEvent.pointerDown(pad, { clientX: 130, clientY: 72 });
  expect(input.dir()).toBe(2);
  return pad;
}

describe('mobile movement release', () => {
  it('stops moving when controls are hidden or removed', () => {
    const { unmount } = render(<TouchControls docked />);
    pressRight(); unmount();
    expect(input.dir()).toBe(-1);
  });
  it('stops moving when pointer capture is lost', () => {
    render(<TouchControls docked />);
    fireEvent.lostPointerCapture(pressRight());
    expect(input.dir()).toBe(-1);
  });
  it('releases the direction when a menu opens', () => {
    render(<TouchControls docked />); pressRight();
    act(() => store.set({ modal: { type: 'map' } }));
    expect(input.dir()).toBe(-1);
  });
  it('releases held run when controls are removed', () => {
    const { unmount } = render(<TouchControls docked />);
    fireEvent.pointerDown(screen.getByRole('button', { name: /^B$/ }));
    expect(input.held.has('b')).toBe(true);
    unmount(); expect(input.held.has('b')).toBe(false);
  });
});