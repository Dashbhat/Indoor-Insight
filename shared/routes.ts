import { z } from 'zod';
import { insertReadingSchema, readings } from './schema';

export const api = {
  readings: {
    latest: {
      method: 'GET' as const,
      path: '/api/readings/latest',
      responses: {
        200: z.array(z.custom<typeof readings.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/readings',
      input: insertReadingSchema,
      responses: {
        201: z.custom<typeof readings.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
