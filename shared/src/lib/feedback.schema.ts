import { z } from 'zod';

/** Runtime contract for a consultation turn rating submission. */
export const consultationRatingSchema = z.object({
  score: z
    .number()
    .int('score must be an integer.')
    .min(1, 'score must be at least 1.')
    .max(5, 'score must be at most 5.'),
  turnId: z.string().min(1, 'turnId must be a non-empty string.'),
  reason: z
    .string()
    .max(500, 'reason must be at most 500 characters.')
    .optional(),
});

/** Returns validated data or structured field errors in `error.issues`. */
export function validateConsultationRating(payload: unknown) {
  return consultationRatingSchema.safeParse(payload);
}
