import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  nameUrdu: z.string().min(1, 'Urdu product name is required'),
  unit: z.enum(['kg', 'piece', 'dozen', 'tray']),
  wholesalePrice: z.number().nonnegative('Wholesale price must be >= 0'),
  retailPrice: z.number().nonnegative('Retail price must be >= 0'),
  category: z.enum(['sweets', 'bread', 'savory', 'other']),
  isActive: z.boolean().optional().default(true),
});

export type ProductInput = z.infer<typeof productSchema>;
