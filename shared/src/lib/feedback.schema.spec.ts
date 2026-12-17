import { expectTypeOf } from 'vitest';
import {
  consultationRatingSchema,
  validateConsultationRating,
  type ConsultationRatingInput,
} from '../index';

describe('consultation rating validation', () => {
  it.each([1, 2, 3, 4, 5])('accepts integer score %i', (score) => {
    const payload = { score, turnId: 'turn-1' };
    expect(consultationRatingSchema.parse(payload)).toEqual(payload);
    expect(validateConsultationRating(payload)).toEqual({
      success: true,
      data: payload,
    });
  });

  it.each([undefined, '', 'Helpful perspective', 'a'.repeat(500)])(
    'accepts an optional bounded reason (case %#)',
    (reason) => {
      const payload = { score: 4, turnId: 'turn-1', reason };
      expect(validateConsultationRating(payload)).toEqual({
        success: true,
        data: payload,
      });
    },
  );

  it.each([-1, 0, 6, 1.5, 4.9, '3', null, undefined, NaN, Infinity])(
    'rejects invalid score %s',
    (score) => {
      const result = validateConsultationRating({ score, turnId: 'turn-1' });
      expect(result.success).toBe(false);
      if (result.success) throw new Error('Expected invalid score to fail.');
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ['score'],
            message: expect.any(String),
          }),
        ]),
      );
    },
  );

  it.each(['', undefined, null, 42])('rejects invalid turnId %s', (turnId) => {
    const result = validateConsultationRating({ score: 3, turnId });
    expect(result.success).toBe(false);
    if (result.success) throw new Error('Expected invalid turnId to fail.');
    expect(result.error.issues[0].path).toEqual(['turnId']);
  });

  it.each([null, 42, 'a'.repeat(501)])(
    'rejects invalid reason (case %#)',
    (reason) => {
      const result = validateConsultationRating({
        score: 3,
        turnId: 'turn-1',
        reason,
      });
      expect(result.success).toBe(false);
      if (result.success) throw new Error('Expected invalid reason to fail.');
      expect(result.error.issues[0].path).toEqual(['reason']);
    },
  );

  it.each([undefined, null, false, 'rating', [], {}, { score: 3 }])(
    'safely rejects malformed payload %j',
    (payload) => {
      expect(validateConsultationRating(payload).success).toBe(false);
    },
  );

  it('reports multiple field issues with clear messages', () => {
    const result = validateConsultationRating({
      score: 6,
      turnId: '',
      reason: 'a'.repeat(501),
    });
    if (result.success) throw new Error('Expected invalid fields to fail.');
    expect(result.error.issues).toEqual([
      expect.objectContaining({
        path: ['score'],
        message: 'score must be at most 5.',
      }),
      expect.objectContaining({
        path: ['turnId'],
        message: 'turnId must be a non-empty string.',
      }),
      expect.objectContaining({
        path: ['reason'],
        message: 'reason must be at most 500 characters.',
      }),
    ]);
  });

  it('exports the inferred input type through the shared entry point', () => {
    expectTypeOf<ConsultationRatingInput>().toEqualTypeOf<{
      score: number;
      turnId: string;
      reason?: string | undefined;
    }>();
  });
});
