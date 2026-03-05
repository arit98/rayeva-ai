import { Request, Response, NextFunction } from 'express';
import { categorizeProductRequestSchema, categorizeProductResponseSchema } from '../schemas/product.schema';
import { generateStructuredResponse } from '../services/ai.service';
import prisma from '../utils/prisma';

const PREDEFINED_CATEGORIES = [
    'Electronics',
    'Clothing',
    'Home & Kitchen',
    'Beauty & Personal Care',
    'Sports & Outdoors',
    'Toys & Games',
    'Food & Beverage',
    'Office Supplies',
];

export const categorizeProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = categorizeProductRequestSchema.parse(req.body);

        const systemPrompt = `You are an expert AI product categorizer and SEO specialist for an e-commerce platform focusing on sustainable commerce.
        Your task is to analyze a product's name and description and provide:
        1. A primary category from the following predefined list ONLY: ${PREDEFINED_CATEGORIES.join(', ')}.
        2. A suitable sub-category.
        3. 5 to 10 relevant SEO tags.
        4. Relevant sustainability filters (e.g., plastic-free, compostable, vegan, recycled, organic, etc.).

        You must return the output strictly as a JSON object matching the following structure:
        {
            "primaryCategory": "string",
            "subCategory": "string",
            "seoTags": ["string", ...],
            "sustainabilityFilters": ["string", ...]
        }`;

        const userPrompt = `Product Name: ${validatedData.name}\nProduct Description: ${validatedData.description}`;

        // ai service
        const aiResult = await generateStructuredResponse(
            'AutoCategory',
            systemPrompt,
            userPrompt,
            categorizeProductResponseSchema
        );

        // db part
        const product = await prisma.product.create({
            data: {
                name: validatedData.name,
                description: validatedData.description,
                price: validatedData.price,
                primaryCategory: aiResult.primaryCategory,
                subCategory: aiResult.subCategory,
                seoTags: JSON.stringify(aiResult.seoTags),
                sustainability: JSON.stringify(aiResult.sustainabilityFilters),
            },
        });

        res.status(201).json({
            message: 'Product categorized and saved successfully',
            product,
            aiAnalysis: aiResult,
        });
    } catch (error) {
        next(error);
    }
};

export const getAllCategorizeProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const conversations = await prisma.product.findMany({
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
