import { z } from 'zod';

export const transactionSchema = z.object({
  type: z.enum(['payment_received', 'return_credit']).default('payment_received'),
  relatedUserId: z.string().min(1, 'Salesman is required'),
  amount: z.number().positive('Amount must be greater than 0'),
  paymentMethod: z.enum(['cash', 'bank_transfer', 'easypaisa']).default('cash'),
  notes: z.string().optional().default(''),
  transactionDate: z.string().or(z.date()).optional(),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
