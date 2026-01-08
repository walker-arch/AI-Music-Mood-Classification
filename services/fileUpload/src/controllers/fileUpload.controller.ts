import prisma from "@repo/db";
import { NotFoundError, validateSchema, ValidationError } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler, CreatedResponse, OkResponse } from "@repo/responsehandler";
import { NextFunction, Request, Response } from "express";
import uploadOnS3 from "../services/fileUpload";
import { ObjectIdSchema } from '@repo/types';
import { classifyQueue } from "@repo/helper";

// Extend Express Request type to include 'file' property
interface MulterRequest extends Request {
    file?: Express.Multer.File;
}
export const uploadFile = asyncHandler(async (req: MulterRequest, res: Response, next: NextFunction) => {

    const songFile = req.file;
    const { title, artist, duration, language } = req.body;

    if (!title) {
        throw new ValidationError("Title is required.");
    }

    if (!songFile) {
        throw new ValidationError("Name and song file are required.");
    }

    const uploadedSongUrl = await uploadOnS3(songFile);
    if (!uploadedSongUrl) {
        throw new NotFoundError()
    }
    // Save to database
    const file = await prisma.file.create({
        data: {
            mimeType: songFile.mimetype,
            size: songFile.size,
            songUrl: uploadedSongUrl,
            provider: "s3",
        }
    });

    await classifyQueue.add(
        "music-classify",
        {
            fileId: file.id,
            audioUrl: file.songUrl,
            title,
            artist,
            duration: Number(duration),
            language,
        },
        {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 5000,
            },
            removeOnComplete: true,
            removeOnFail: false,
        }
    );

    res.status(201).json(new CreatedResponse("File uploaded successfully"));
});

export const getFile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id);
    const file = await prisma.file.findUnique({ where: { id, isDeleted: false } });

    if (!file) {
        throw new NotFoundError("File not found");
    }
    res.status(200).json(new OkResponse(file));
})
export const securedPlaybackUrl = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id);
    const file = await prisma.file.findUnique({ where: { id, isDeleted: false } });
    if (!file) {
        throw new NotFoundError("File not found");
    }
    // TODO: Assuming the file.songUrl is a pre-signed URL or can be converted to one
    res.status(200).json(new OkResponse({ presignedUrl: file.songUrl }));
})

export const deleteFile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id);
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) {
        throw new NotFoundError("File not found");
    }
    await prisma.file.update({
        where: { id },
        data: { isDeleted: true }
    });
    res.status(200).json(new OkResponse());
})