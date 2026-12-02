import { z } from 'zod';

export const dispatchItemSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  productName: z.string().min(1),
  quantity: z.number().positive('Quantity must be greater than 0'),
  unit: z.string().min(1),
  wholesalePrice: z.number().nonnegative(),
  lineTotal: z.number().nonnegative(),
});

export const createDispatchSchema = z.object({
  recipientId: z.string().min(1, 'Recipient is required'),
  items: z.array(dispatchItemSchema).min(1, 'At least one item is required'),
  notes: z.string().optional().default(''),
});

export type CreateDispatchInput = z.infer<typeof createDispatchSchema>;
