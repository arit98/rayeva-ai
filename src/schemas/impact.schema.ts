import { z } from 'zod';

export const generateImpactReportRequestSchema = z.object({
    orderId: z.string().min(1, 'Order ID is required'),
});

export const impactReportResponseSchema = z.object({
    estimatedPlasticSavedKg: z.number(),
    carbonAvoidedKg: z.number(),
    localSourcingSummary: z.string(),
    impactStatement: z.string()
});

export type GenerateImpactReportRequest = z.infer<typeof generateImpactReportRequestSchema>;
export type ImpactReportResponse = z.infer<typeof impactReportResponseSchema>;
