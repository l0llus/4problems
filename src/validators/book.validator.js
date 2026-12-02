import { z } from 'zod';

const GENRES = ['FANTASY', 'SCIFI', 'DETECTIVE', 'ROMANCE', 'HISTORY', 'NONFICTION'];
const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date');

const bookFields = {
  title: z.string().trim().min(1, 'Title is required').max(255, 'Title is too long'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(10000),
  isbn: z.string().regex(/^[0-9-]{10,20}$/, 'ISBN must be 10-20 digits or dashes'),
  pages: z.number().int().min(1).max(5000),
  price: z.number().min(0).max(100000),
  published_date: dateStr,
  genre: z.enum(GENRES, { message: `Genre must be one of: ${GENRES.join(', ')}` }),
  author_id: z.number().int().positive(),
};

const optionalFields = {
  rating: z.number().min(0).max(5).optional(),
  is_available: z.boolean().optional(),
  language: z.string().trim().min(2).max(40).optional(),
  cover_url: z.string().url('Must be a valid URL').max(500).nullable().optional(),
};

// POST та PUT: усі обов'язкові поля
export const bookCreateSchema = z.object({ ...bookFields, ...optionalFields }).strict();

// PATCH: усе необов'язкове, але хоча б одне поле
export const bookPatchSchema = bookCreateSchema
  .partial()
  .strict()
  .refine((o) => Object.keys(o).length > 0, 'At least one field must be provided');

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('id must be a positive integer'),
});

// query-параметри для GET /books і /books/count
export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(10),
  offset: z.coerce.number().int().min(0).default(0),
  sort: z.enum(['id', 'title', 'price', 'rating', 'pages', 'published_date']).default('id'),
  order: z.enum(['asc', 'desc']).default('asc'),
  genre: z.enum(GENRES).optional(),
  author_id: z.coerce.number().int().positive().optional(),
  is_available: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  search: z.string().trim().max(100).optional(),
});
