import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';
import prisma from '../utils/prisma';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const generateStructuredResponse = async <T extends z.ZodType>(
    moduleName: string,
    systemPrompt: string,
    userPrompt: string,
    schema: T
): Promise<z.infer<T>> => {
    const modelName = 'gemini-2.5-flash';

    try {
        const model = genAI.getGenerativeModel({
            model: modelName,
            systemInstruction: systemPrompt,
        });

        const result = await model.generateContent({
            contents: [
                { role: 'user', parts: [{ text: userPrompt }] }
            ],
            generationConfig: {
                responseMimeType: 'application/json',
            }
        });

        const responseContent = result.response.text();

        if (!responseContent) {
            throw new Error('Failed to get AI response content');
        }

        const parsedJson = JSON.parse(responseContent);
        const validatedData = schema.parse(parsedJson);

        await prisma.aILog.create({
            data: {
                module: moduleName,
                prompt: `System: ${systemPrompt}\nUser: ${userPrompt}`,
                response: responseContent,
                model: modelName,
                tokensUsed: result.response.usageMetadata?.totalTokenCount || 0,
            },
        });

        return validatedData;
    } catch (error) {
        console.error('AI Service Error:', error);
        throw error;
    }
};
