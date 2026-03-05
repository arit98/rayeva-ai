import { z } from 'zod';

export const generateProposalRequestSchema = z.object({
    clientName: z.string().min(1, 'Client name is required'),
    requirements: z.string().min(1, 'Requirements are required'),
    budget: z.number().min(1, 'Budget must be greater than 0'),
});

export const b2bProposalResponseSchema = z.object({
    productMix: z.array(z.object({
        productName: z.string(),
        quantity: z.number(),
        justification: z.string()
    })),
    budgetAllocation: z.object({
        productsCost: z.number(),
        logisticsCost: z.number(),
        otherCosts: z.number(),
        totalEstimatedCost: z.number()
    }),
    costBreakdown: z.array(z.object({
        item: z.string(),
        amount: z.number()
    })),
    impactPositioningSummary: z.string()
});

export type GenerateProposalRequest = z.infer<typeof generateProposalRequestSchema>;
export type B2bProposalResponse = z.infer<typeof b2bProposalResponseSchema>;
