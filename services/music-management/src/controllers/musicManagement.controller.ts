import prisma from "@repo/db";
import { NotFoundError, validateSchema } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler, CreatedResponse, OkResponse } from "@repo/responsehandler";
import { ObjectIdSchema } from '@repo/types';
import { NextFunction, Request, Response } from "express";

export const createSong = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    // TODO: Implementation for creating a song
    res.status(201).json(new CreatedResponse("Song created successfully"));
});

export const getSong = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const songId = validateSchema(ObjectIdSchema, req.params.id);

    const song = await prisma.song.findUnique({
        where: { id: songId },
    });

    if (!song) {
        throw new NotFoundError("Song not found");
    }

    const data = {
        id: song.id,
        title: song.title,
        artist: song.artist,
        mood: song.mood,
        confidence: song.confidence,
        language: song.language,
        duration: song.duration,
        isActive: song.isActive,
        isProcessed: song.isProcessed,
        createdAt: song.createdAt,
        fileId: song.fileId,
    }

    res.status(200).json(new OkResponse(data));
});

export const getSongs = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const songs = await prisma.song.findMany();

    const data = songs.map(song => ({
        id: song.id,
        title: song.title,
        artist: song.artist,
        mood: song.mood,
        duration: song.duration,
        isActive: song.isActive,
        createdAt: song.createdAt,
    }));

    res.status(200).json(new OkResponse(data));
});

export const updateSongs = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const songId = validateSchema(ObjectIdSchema, req.params.id);

    const song = await prisma.song.findUnique({
        where: { id: songId },
    });
    if (!song) {
        throw new NotFoundError("Song not found");
    }
    const { title, artist, mood, language } = req.body;

    await prisma.song.update({
        where: { id: songId },
        data: { title, artist, mood, language }
    });
    res.status(200).json(new AcceptedResponse("Song updated successfully"));
});

export const toggleSongActivation = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const songId = validateSchema(ObjectIdSchema, req.params.id);

    const song = await prisma.song.findUnique({
        where: { id: songId },
    });

    if (!song) {
        throw new NotFoundError("Song not found");
    }

    await prisma.song.update({
        where: { id: songId },
        data: { isActive: !song.isActive },
    });

    res.status(200).json(new AcceptedResponse("Song activation toggled successfully"));
});

export const markSongAsProcessed = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const songId = validateSchema(ObjectIdSchema, req.params.id);

    const song = await prisma.song.findUnique({
        where: { id: songId },
    });

    if (!song) {
        throw new NotFoundError("Song not found");
    }

    const {mood, confidence, duration} = req.body;

    await prisma.song.update({
        where: { id: songId },
        data: { isProcessed: true, mood, confidence, duration },
    });
    res.status(200).json(new AcceptedResponse("Song marked as processed successfully"));
});