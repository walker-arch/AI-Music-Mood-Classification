import prisma from '@repo/db';
import { NotFoundError } from '@repo/errorhandler';
import { Request } from 'express';

export const getUserData = async (req: Request) => {
    const user = await prisma.user.findUnique({
        where: {
            id: req.user?.id,
            isBlocked: false,
            isDeleted: false
        }
    })
    if (!user) {
        throw new NotFoundError()
    }
    return user;
}