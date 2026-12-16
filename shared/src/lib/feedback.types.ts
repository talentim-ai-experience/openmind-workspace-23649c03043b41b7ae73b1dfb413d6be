import type { z } from 'zod';
import type { consultationRatingSchema } from './feedback.schema';

export type ConsultationRatingInput = z.infer<typeof consultationRatingSchema>;
