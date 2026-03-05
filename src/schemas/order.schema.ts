import { z } from 'zod';

export const createOrderSchema = z.object({
    customerName: z.string().min(1, 'Customer Name is required'),
    customerPhone: z.string().min(1, 'Customer Phone is required'),
    status: z.string().optional(),
    totalAmount: z.number().positive('Total Amount must be a positive number'),
    trackingUrl: z.string().url().optional().or(z.literal('')),
});
