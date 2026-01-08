import prisma from "@repo/db";
import { ForbiddenError, NotFoundError, validateSchema, ValidationError } from "@repo/errorhandler";
import { ACCESS_TOKEN_SECRET, getUserData, REFRESH_TOKEN_SECRET } from "@repo/helper";
import { AcceptedResponse, asyncHandler, CreatedResponse, OkResponse } from "@repo/responsehandler";
import { LoginSchema, SignupSchema } from "@repo/types";
import bcrypt from "bcrypt";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { setCookie } from "../utils/setCookie";

export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(LoginSchema, req.body);
    const user = await prisma.user.findUnique({
        where: { email: parseData.email, isDeleted: false, isBlocked: false }
    })

    if (!user) {
        throw new NotFoundError("User not found")
    }

    const vaildatePassword = await bcrypt.compare(parseData.password, user.password)

    if (!vaildatePassword) {
        throw new ValidationError("invalid creadential")
    }

    const accessToken = jwt.sign({ id: user.id, role: user.role }, ACCESS_TOKEN_SECRET, {
        expiresIn: "15m"
    });

    const refreshToken = jwt.sign({ id: user.id, role: user.role }, REFRESH_TOKEN_SECRET, {
        expiresIn: "7d"
    });

    await prisma.user.update({
        where: { id: user.id },
        data: {
            refresh: refreshToken,
            lastLogin: new Date()
        }
    })

    setCookie(res, "access_token", accessToken)
    setCookie(res, "refresh_token", refreshToken)

    res.status(200).json(new OkResponse({ accessToken: accessToken, refreshToken: refreshToken }))
})

export const signup = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const parseData = validateSchema(SignupSchema, req.body)

    const existingUser = await prisma.user.findUnique({
        where: { email: parseData.email }
    })

    if (existingUser) {
        throw new ValidationError("Email already in use")
    }

    const hashPassword = await bcrypt.hash(parseData.password, 10);

    try {
        await prisma.user.create({
            data: {
                email: parseData.email,
                password: hashPassword,
                name: parseData.name,
                mobile: parseData.mobile,
            }
        })

    } catch (error) {
        throw new ValidationError("User not valid")
    }
    res.status(201).json(new CreatedResponse())
})

export const refresh = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.["refresh_token"] || req.body.refresh;

    if (!token) {
        res.clearCookie("access_token")
        res.clearCookie("refresh_token")
        res.status(203).json(new AcceptedResponse("token removed"))
        return
    }

    try {
        const decoded = jwt.verify(token, REFRESH_TOKEN_SECRET) as {
            id: string;
            role: string;
        };
        req.user = decoded;
    } catch (error: any) {
        res.clearCookie("access_token")
        res.clearCookie("refresh_token")
        res.status(203).json(new AcceptedResponse("token removed"))
        return
    }

    const user = await getUserData(req)

    const accessToken = jwt.sign({ id: user.id, role: user.role }, ACCESS_TOKEN_SECRET, {
        expiresIn: "15m"
    });

    const refreshToken = jwt.sign({ id: user.id, role: user.role }, REFRESH_TOKEN_SECRET, {
        expiresIn: "7d"
    });

    await prisma.user.update({
        where: { id: user.id },
        data: {
            refresh: refreshToken,
            lastLogin: new Date()
        }
    })

    setCookie(res, "access_token", accessToken)
    setCookie(res, "refresh_token", refreshToken)

    res.status(200).json(new OkResponse({ accessToken, refreshToken }))
})

export const logout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    // const user = await getUserData(req)

    res.clearCookie("access_token")
    res.clearCookie("refresh_token")

    // await prisma.user.update({
    //     where: { id: user.id },
    //     data: {
    //         refresh: null
    //     }
    // })

    res.status(202).json(new AcceptedResponse())

})