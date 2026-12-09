import { z } from 'zod';
import { AppError } from './AppError.js';

export function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Request validation failed',
      result.error.flatten(),
    );
  }
  return result.data;
}
