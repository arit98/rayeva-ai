import { Request, Response, NextFunction } from 'express';
import { generateImpactReportRequestSchema, impactReportResponseSchema } from '../schemas/impact.schema';
import { generateStructuredResponse } from '../services/ai.service';
import prisma from '../utils/prisma';

export const generateImpactReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = generateImpactReportRequestSchema.parse(req.body);

        const order = await prisma.order.findUnique({
            where: { id: validatedData.orderId }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const existingReport = await prisma.impactReport.findUnique({
            where: { orderId: validatedData.orderId }
        });

        if (existingReport) {
            return res.status(400).json({ error: 'Impact report already exists for this order', report: existingReport });
        }

        const systemPrompt = `You are an AI Sustainability Impact Analyst for an eco-friendly e-commerce platform.
        Your task is to estimate the environmental impact of an order and generate a detailed report.
        Calculate reasonable logic-based estimations for plastic saved and carbon avoided based on the order's total value (assume typical sustainable products).
        Provide a summary of local sourcing and a general impact statement.

        You must return the output strictly as a JSON object matching the following structure:
        {
            "estimatedPlasticSavedKg": 0,
            "carbonAvoidedKg": 0,
            "localSourcingSummary": "string",
            "impactStatement": "string"
        }`;

        const userOrderContext = `Order Amount: $${order.totalAmount}\nStatus: ${order.status}`;
        const userPrompt = `Generate an impact report for this order.\n${userOrderContext}`;

        const aiResult = await generateStructuredResponse(
            'ImpactReport',
            systemPrompt,
            userPrompt,
            impactReportResponseSchema
        );

        const impactReport = await prisma.impactReport.create({
            data: {
                orderId: validatedData.orderId,
                plasticSaved: aiResult.estimatedPlasticSavedKg,
                carbonAvoided: aiResult.carbonAvoidedKg,
                localSourcing: aiResult.localSourcingSummary,
                impactStatement: aiResult.impactStatement,
            },
        });

        res.status(201).json({
            message: 'Impact report generated successfully',
            report: impactReport,
        });
    } catch (error) {
        next(error);
    }
};

export const getAllImpactReports = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const conversations = await prisma.impactReport.findMany({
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