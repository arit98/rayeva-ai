import { z } from 'zod';

export const categorizeProductRequestSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    description: z.string().min(1, 'Product description is required'),
    price: z.number().optional(),
});

export const categorizeProductResponseSchema = z.object({
    primaryCategory: z.string(),
    subCategory: z.string(),
    seoTags: z.array(z.string()).min(5).max(10),
    sustainabilityFilters: z.array(z.string()),
});

export type CategorizeProductRequest = z.infer<typeof categorizeProductRequestSchema>;
export type CategorizeProductResponse = z.infer<typeof categorizeProductResponseSchema>;
