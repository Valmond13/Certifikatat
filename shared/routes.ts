
import { z } from 'zod';
import { students, insertStudentSchema, importRequestSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  students: {
    list: {
      method: 'GET' as const,
      path: '/api/students',
      input: z.object({
        category: z.string().optional(),
        isGiven: z.string().optional(), // "true" or "false"
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof students.$inferSelect>()),
      },
    },
    import: {
      method: 'POST' as const,
      path: '/api/students/import',
      input: importRequestSchema,
      responses: {
        200: z.object({
          added: z.number(),
          duplicates: z.number(),
          errors: z.array(z.string()),
        }),
      },
    },
    toggleGiven: {
      method: 'PATCH' as const,
      path: '/api/students/:id/given',
      input: z.object({ isGiven: z.boolean() }),
      responses: {
        200: z.custom<typeof students.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/students/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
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
