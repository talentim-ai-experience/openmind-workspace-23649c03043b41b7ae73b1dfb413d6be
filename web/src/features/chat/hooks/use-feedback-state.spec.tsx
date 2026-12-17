// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { useFeedbackState } from './use-feedback-state';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('useFeedbackState', () => {
  it('starts with no rated message turns', () => {
    const { result } = renderHook(useFeedbackState);
    expect(result.current.isRated('turn-1')).toBe(false);
    expect(result.current.isRated('turn-2')).toBe(false);
  });

  it('marks a turn without marking unrelated turns', () => {
    const { result } = renderHook(useFeedbackState);
    act(() => result.current.markAsRated('turn-1'));
    expect(result.current.isRated('turn-1')).toBe(true);
    expect(result.current.isRated('turn-2')).toBe(false);
  });

  it('preserves every turn across batched updates', () => {
    const { result } = renderHook(useFeedbackState);
    act(() => {
      result.current.markAsRated('turn-1');
      result.current.markAsRated('turn-2');
      result.current.markAsRated('turn-1');
      result.current.markAsRated('turn-3');
    });
    for (const id of ['turn-1', 'turn-2', 'turn-3']) {
      expect(result.current.isRated(id)).toBe(true);
    }
  });

  it('ignores duplicate ratings without replacing the rated set', () => {
    const { result } = renderHook(useFeedbackState);
    act(() => result.current.markAsRated('turn-1'));
    const isRated = result.current.isRated;
    act(() => result.current.markAsRated('turn-1'));
    expect(result.current.isRated).toBe(isRated);
    expect(result.current.isRated('turn-1')).toBe(true);
  });

  it('clears every rating and allows turns to be rated again', () => {
    const { result } = renderHook(useFeedbackState);
    act(() => {
      result.current.markAsRated('turn-1');
      result.current.markAsRated('turn-2');
    });
    act(() => result.current.clearRated());
    expect(result.current.isRated('turn-1')).toBe(false);
    expect(result.current.isRated('turn-2')).toBe(false);
    act(() => result.current.markAsRated('turn-1'));
    expect(result.current.isRated('turn-1')).toBe(true);
  });

  it('can clear an already empty collection', () => {
    const { result } = renderHook(useFeedbackState);
    act(() => result.current.clearRated());
    expect(result.current.isRated('turn-1')).toBe(false);
  });

  it('keeps ratings across rerenders', () => {
    const { result, rerender } = renderHook(useFeedbackState);
    act(() => result.current.markAsRated('turn-1'));
    rerender();
    expect(result.current.isRated('turn-1')).toBe(true);
  });

  it('isolates mounted conversations and resets on remount', () => {
    const first = renderHook(useFeedbackState);
    const second = renderHook(useFeedbackState);
    act(() => first.result.current.markAsRated('turn-1'));
    expect(second.result.current.isRated('turn-1')).toBe(false);
    first.unmount();
    const fresh = renderHook(useFeedbackState);
    expect(fresh.result.current.isRated('turn-1')).toBe(false);
  });

  it('never accesses browser storage', () => {
    const local = vi.spyOn(window, 'localStorage', 'get');
    const session = vi.spyOn(window, 'sessionStorage', 'get');
    const { result, unmount } = renderHook(useFeedbackState);
    act(() => result.current.markAsRated('turn-1'));
    act(() => result.current.clearRated());
    unmount();
    expect(local).not.toHaveBeenCalled();
    expect(session).not.toHaveBeenCalled();
  });
});
