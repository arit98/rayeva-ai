import { z } from 'zod';

export const whatsappWebhookRequestSchema = z.object({
    customerPhone: z.string().min(1, 'Customer phone is required'),
    message: z.string().min(1, 'Message is required'),
    orderId: z.string().optional(),
});

export const whatsappBotResponseSchema = z.object({
    responseText: z.string(),
    intent: z.enum(['ORDER_STATUS', 'RETURN_POLICY', 'REFUND_REQUEST', 'GENERAL_INQUIRY', 'ESCALATION']),
    escalate: z.boolean(),
});

export type WhatsappWebhookRequest = z.infer<typeof whatsappWebhookRequestSchema>;
export type WhatsappBotResponse = z.infer<typeof whatsappBotResponseSchema>;
