import { Request, Response, NextFunction } from 'express';
import { whatsappWebhookRequestSchema, whatsappBotResponseSchema } from '../schemas/webhook.schema';
import { generateStructuredResponse } from '../services/ai.service';
import prisma from '../utils/prisma';
import twilio from 'twilio';

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

export const handleWhatsAppWebhook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = whatsappWebhookRequestSchema.parse(req.body);

        if (validatedData.message.toLowerCase().includes('help')) {
            const waLink = `https://wa.me/${validatedData.customerPhone}?text=Need%20Help!%20Customer:%20${encodeURIComponent(validatedData.customerPhone)}`;
            const responseText = `Please reach out to our human support team here: ${waLink}`;

            await twilioClient.messages.create({
                from: 'whatsapp:+14155238886',
                contentSid: 'HXb5b62575e6e4ff6129ad7c8efe1f983e',
                contentVariables: '{"1":"12/1","2":"3pm"}',
                to: `whatsapp:${validatedData.customerPhone}`
            });

            const conversation = await prisma.conversation.create({
                data: {
                    customerPhone: validatedData.customerPhone,
                    message: validatedData.message,
                    response: responseText,
                    intent: 'ESCALATION',
                    escalated: true,
                },
            });

            return res.status(200).json({
                message: 'Message processed successfully',
                reply: responseText,
                intent: 'ESCALATION',
                escalated: true,
                conversationId: conversation.id
            });
        }

        let orderContext = '';
        if (validatedData.orderId) {
            const order = await prisma.order.findUnique({
                where: { id: validatedData.orderId },
            });
            if (order) {
                orderContext = `\nOrder Details:\n- Status: ${order.status}\n- Total Amount: $${order.totalAmount}\n- Tracking URL: ${order.trackingUrl || 'N/A'}`;
            } else {
                orderContext = `\nOrder Details: Order ID ${validatedData.orderId} not found in the system.`;
            }
        }

        const systemPrompt = `You are a helpful and empathetic AI customer support bot for an e-commerce platform on WhatsApp.
        Your task is to analyze the customer's message and provide a suitable response.

        Guidelines:
        - If the user asks about their order status, use the provided Order Details context to answer.
        - If the user asks about return policies, inform them that returns are accepted within 30 days of delivery for unused items in original packaging.
        - If the user requests a refund or has a high-priority issue (e.g., damaged item, angry customer), you MUST set the 'escalate' flag to true and inform the user that a human agent will contact them shortly.
        - Keep responses concise, friendly, and suitable for WhatsApp.

        You must return the output strictly as a JSON object matching the following structure:
        {
            "responseText": "string",
            "intent": "ORDER_STATUS" | "RETURN_POLICY" | "REFUND_REQUEST" | "GENERAL_INQUIRY" | "ESCALATION",
            "escalate": boolean
        }`;

        const userPrompt = `Customer Message: "${validatedData.message}"${orderContext}`;

        const aiResult = await generateStructuredResponse(
            'WhatsAppBot',
            systemPrompt,
            userPrompt,
            whatsappBotResponseSchema
        );

        // send resp to twilo wa
        await twilioClient.messages.create({
            from: 'whatsapp:+14155238886',
            body: aiResult.responseText,
            to: `whatsapp:${validatedData.customerPhone}`
        });

        const conversation = await prisma.conversation.create({
            data: {
                customerPhone: validatedData.customerPhone,
                message: validatedData.message,
                response: aiResult.responseText,
                intent: aiResult.intent,
                escalated: aiResult.escalate,
            },
        });

        res.status(200).json({
            message: 'Message processed successfully',
            reply: aiResult.responseText,
            intent: aiResult.intent,
            escalated: aiResult.escalate,
            conversationId: conversation.id,
        });
    } catch (error) {
        next(error);
    }
};

export const getAllConversations = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const conversations = await prisma.conversation.findMany({
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.status(200).json({
            success: true,
            data: conversations
        });
    } catch (error) {
        next(error);
    }
};
