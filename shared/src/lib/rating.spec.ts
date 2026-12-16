import { getRatingLabel } from '../index';

describe('getRatingLabel', () => {
  it.each([
    [1, 'Poor'],
    [2, 'Fair'],
    [3, 'Good'],
    [4, 'Very Good'],
    [5, 'Excellent'],
  ] as const)('maps score %i to %s', (score, label) => {
    expect(getRatingLabel(score)).toBe(label);
  });

  it.each([
    undefined,
    null,
    -1,
    0,
    6,
    100,
    1.5,
    4.999,
    NaN,
    Infinity,
    -Infinity,
    '1',
    '5',
    '',
    true,
    false,
    {},
    [],
    [1],
    Symbol('rating'),
    1n,
  ])('returns Unrated for invalid input (case %#)', (score) => {
    expect(getRatingLabel(score)).toBe('Unrated');
  });

  it('does not coerce or mutate input objects', () => {
    const valueOf = vi.fn(() => {
      throw new Error('Numeric coercion is forbidden.');
    });
    const toString = vi.fn(() => {
      throw new Error('String coercion is forbidden.');
    });
    const score = Object.freeze({ valueOf, toString });
    expect(getRatingLabel(score)).toBe('Unrated');
    expect(getRatingLabel(score)).toBe('Unrated');
    expect(valueOf).not.toHaveBeenCalled();
    expect(toString).not.toHaveBeenCalled();
  });
});
