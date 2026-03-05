import { Request, Response, NextFunction } from 'express';
import { createOrderSchema } from '../schemas/order.schema';
import prisma from '../utils/prisma';

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = createOrderSchema.parse(req.body);

        const order = await prisma.order.create({
            data: {
                ...validatedData,
                status: validatedData.status || 'PENDING',
            },
        });

        res.status(201).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

export const getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const orders = await prisma.order.findMany({
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.status(200).json({
            success: true,
            data: orders,
        });
    } catch (error) {
        next(error);
    }
};
