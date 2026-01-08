import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "../constants/jwt";
import { UnauthorizedError } from '@repo/errorhandler';
import { asyncHandler } from '@repo/responsehandler';

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                role: string;
            };
        }
    }
}

export const optionalAuth = asyncHandler((
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const header = req.cookies?.["access_token"] || req.headers.authorization;
    const token = header?.replace("Bearer ", "");

    if (!token) {
        req.user = undefined; // no login
        return next();
    }

    try {
        const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET) as {
            id: string;
            role: string;
        };
        req.user = decoded;
        next();
    } catch (error) {
        throw new UnauthorizedError()
    }
});
