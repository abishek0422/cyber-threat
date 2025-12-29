import { z } from 'zod';
import { insertScanSchema, insertFeedbackSchema, scans, feedback } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  analyze: {
    method: 'POST' as const,
    path: '/api/analyze',
    input: z.object({ url: z.string().url() }),
    responses: {
      200: z.custom<typeof scans.$inferSelect>(),
      400: errorSchemas.validation,
      500: errorSchemas.internal,
    },
  },
  feedback: {
    method: 'POST' as const,
    path: '/api/feedback',
    input: insertFeedbackSchema,
    responses: {
      200: z.custom<typeof feedback.$inferSelect>(),
      400: errorSchemas.validation,
    },
  },
  history: {
    method: 'GET' as const,
    path: '/api/scans',
    responses: {
      200: z.array(z.custom<typeof scans.$inferSelect>()),
    },
  },
};
