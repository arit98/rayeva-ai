import { Request, Response, NextFunction } from 'express';
import { generateProposalRequestSchema, b2bProposalResponseSchema } from '../schemas/proposal.schema';
import { generateStructuredResponse } from '../services/ai.service';
import prisma from '../utils/prisma';

export const generateB2bProposal = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = generateProposalRequestSchema.parse(req.body);

        const systemPrompt = `You are an expert AI B2B Sales and Sustainability Consultant for an eco-friendly e-commerce platform.
        Your task is to generate a B2B proposal for a client based on their requirements and budget.
        Focus on suggesting a sustainable product mix, allocating the budget, estimating costs, and providing an impact positioning summary.

        You must return the output strictly as a JSON object matching the following structure:
        {
            "productMix": [{"productName": "string", "quantity": 0, "justification": "string"}],
            "budgetAllocation": {"productsCost": 0, "logisticsCost": 0, "otherCosts": 0, "totalEstimatedCost": 0},
            "costBreakdown": [{"item": "string", "amount": 0}],
            "impactPositioningSummary": "string"
        }
        Make sure totalEstimatedCost is less than or equal to the budget.`;

        const userPrompt = `Client Name: ${validatedData.clientName}\nRequirements: ${validatedData.requirements}\nBudget: $${validatedData.budget}`;

        const aiResult = await generateStructuredResponse(
            'B2BProposal',
            systemPrompt,
            userPrompt,
            b2bProposalResponseSchema
        );

        const proposal = await prisma.proposal.create({
            data: {
                clientName: validatedData.clientName,
                requirements: validatedData.requirements,
                budget: validatedData.budget,
                productMix: JSON.stringify(aiResult.productMix),
                budgetAllocation: JSON.stringify(aiResult.budgetAllocation),
                costBreakdown: JSON.stringify(aiResult.costBreakdown),
                impactSummary: aiResult.impactPositioningSummary,
            },
        });

        res.status(201).json({
            message: 'B2B Proposal generated successfully',
            proposal,
            aiAnalysis: aiResult,
        });
    } catch (error) {
        next(error);
    }
};

export const getAllProposals = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const conversations = await prisma.proposal.findMany({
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
