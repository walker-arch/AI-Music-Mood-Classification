import prisma from "@repo/db";
import { NotFoundError, validateSchema } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler, OkResponse } from "@repo/responsehandler";
import { ObjectIdSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";
import { roleSchema } from '@repo/types';

export const getAllUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await prisma.user.findMany({
        where: {
            isDeleted: false
        },
        include: {
            walletTransactions: true
        }
    })

    // Aggregate the wallet amount for every user
    const usersWithWalletAmount = user.map((u: {
        name: string;
        email: string;
        mobile: string;
        id: string;
        role: string;
        walletTransactions: { amount?: number; type?: string }[];
        lastLogin: Date | null;
        createdAt: Date;
        isBlocked: boolean;
    }) => {
        const totalWalletAmount = u.walletTransactions.reduce((acc: number, tx: { amount?: number; type?: string }) => {
            if (["deposit", "refund", "admin_adjustment"].includes(tx.type ?? "")) {
                return acc + Number(tx.amount ?? 0);
            } else if (tx.type === "purchase") {
                return acc - Number(tx.amount ?? 0);
            }
            return acc;
        }, 0);
        return {
            name: u.name,
            email: u.email,
            mobile: u.mobile,
            id: u.id,
            role: u.role,
            balance: totalWalletAmount,
            lastLogin: u.lastLogin,
            createdAt: u.createdAt,
            isBlocked: u.isBlocked
        };
    });

    res.status(200).json(new OkResponse(usersWithWalletAmount))
})

export const toggleBlockUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)

    const user = await prisma.user.findUnique({
        where: { id }
    })

    if (!user) {
        throw new NotFoundError()
    }

    await prisma.user.update({
        where: { id },
        data: {
            isBlocked: !user.isBlocked
        }
    })

    res.status(201).json(new AcceptedResponse())
})

export const updateRole = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)
    const role = validateSchema(roleSchema, req.body.role)

    const user = await prisma.user.findUnique({
        where: { id }
    })

    if (!user) {
        throw new NotFoundError()
    }

    await prisma.user.update({
        where: { id },
        data: {
            role: role
        }
    })

    res.status(201).json(new AcceptedResponse())
})

export const deleteUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)

    const user = await prisma.user.findUnique({
        where: { id }
    })

    if (!user) {
        throw new NotFoundError()
    }

    await prisma.user.update({
        where: { id },
        data: {
            isDeleted: true
        }
    })

    res.status(201).json(new AcceptedResponse())
})