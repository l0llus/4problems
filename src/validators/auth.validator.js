import { z } from 'zod';

export const signUpSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
}).strict();

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
}).strict();