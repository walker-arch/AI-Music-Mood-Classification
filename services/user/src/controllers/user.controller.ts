import prisma from "@repo/db";
import { NotFoundError, validateSchema, ValidationError } from "@repo/errorhandler";
import { getUserData } from "@repo/helper";
import { AcceptedResponse, asyncHandler, OkResponse } from "@repo/responsehandler";
import { ChangePasswordSchema, UpdateUserSchema } from "@repo/types";
import bcrypt from "bcrypt";
import { NextFunction, Request, Response } from "express";

export const getInfo = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await getUserData(req)

    // // Aggregate sum of walletTransactions
    // const walletSum = await prisma.walletTransaction.aggregate({
    //     where: { userId: user.id },
    //     _sum: { amount: true }
    // });
    // if (!user) {
    //     throw new NotFoundError("User not found")
    // }

    res.status(200).json(new OkResponse({
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        // balance: walletSum._sum.amount
    }))
})

export const updateUser = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(UpdateUserSchema, req.body)

    const user = await getUserData(req)

    await prisma.user.update({
        where: {
            id: user.id
        },
        data: {
            name: parseData.name,
            mobile: parseData.mobile
        }
    })

    res.status(201).json(new AcceptedResponse())
})

export const changePassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const parseData = validateSchema(ChangePasswordSchema, req.body)

    const user = await getUserData(req)

    const vaildatePassword = await bcrypt.compare(parseData.oldPassword, user.password)

    if (!vaildatePassword) {
        throw new ValidationError("invalid creadential")
    }

    const hashPassword = await bcrypt.hash(parseData.newPassword, 10);


    await prisma.user.update({
        where: {
            id: req.user?.id
        },
        data: {
            password: hashPassword,
        }
    })

    res.status(202).json(new AcceptedResponse())
})