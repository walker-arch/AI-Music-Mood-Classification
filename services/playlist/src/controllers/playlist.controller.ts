import prisma from "@repo/db";
import { NotFoundError, validateSchema } from "@repo/errorhandler";
import { asyncHandler, CreatedResponse, OkResponse } from "@repo/responsehandler";
import { ObjectIdSchema } from '@repo/types';
import { NextFunction, Request, Response } from "express";
import { Mood } from "@prisma/client";

export const createSystemPlaylist = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { mood, songId } = req.body;


    const playlist = await prisma.playlist.findFirst({
        where: {
            mood: mood,
        },
    });

    if (playlist) {

        await prisma.playlistSong.create({
            data: {
                playlistId: playlist.id,
                songId,
            },
        });
        return res.status(200).json(new OkResponse("Add song to existing playlist"));
    } else {

        await prisma.$transaction(async (tx) => {
            // Create playlist
            const newPlaylist = await tx.playlist.create({
                data: {
                    mood,
                    isSystem: true,
                    name: `${mood} Playlist`,
                },
            });

            await tx.playlistSong.create({
                data: {
                    playlistId: newPlaylist.id,
                    songId: songId,
                },
            });
        });

        res.status(201).json(new CreatedResponse("System playlist created successfully"));
    }
});

export const getPlaylist = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const playlistId = validateSchema(ObjectIdSchema, req.params.id);

    const playlist = await prisma.playlist.findUnique({
        where: { id: playlistId },
        include: {
            songs: {
                include: {
                    song: true,
                },
            },
        },
    });

    if (!playlist) {
        throw new NotFoundError("Playlist not found");
    }

    const data = {
        id: playlist.id,
        name: playlist.name,
        mood: playlist.mood,
        isSystem: playlist.isSystem,
        createdAt: playlist.createdAt,
        songs: playlist.songs.map(ps => ({
            id: ps.song.id,
            title: ps.song.title,
            artist: ps.song.artist,
            mood: ps.song.mood,
            duration: ps.song.duration,
            isActive: ps.song.isActive,
            createdAt: ps.song.createdAt,
            fileId: ps.song.fileId,
        })),
    };

    res.status(200).json(new OkResponse(data));
});

export const getPlaylistByMood = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const mood = req.params.mood;

    const playlist = await prisma.playlist.findFirst({
        where: { mood: mood as Mood },
        include: {
            songs: {
                include: {
                    song: true,
                },
            },
        },
    });

    if (!playlist) {
        res.status(200).json(new OkResponse({}));
        return;
    }

    const data = {
        id: playlist.id,
        name: playlist.name,
        mood: playlist.mood,
        isSystem: playlist.isSystem,
        createdAt: playlist.createdAt,
        songs: playlist.songs.map(ps => ({
            id: ps.song.id,
            title: ps.song.title,
            artist: ps.song.artist,
            mood: ps.song.mood,
            duration: ps.song.duration,
            isActive: ps.song.isActive,
            createdAt: ps.song.createdAt,
            fileId: ps.song.fileId,
        })),
    };

    res.status(200).json(new OkResponse(data));
});

export const getPlaylists = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const playlists = await prisma.playlist.findMany();

    const data = playlists.map(playlist => ({
        id: playlist.id,
        name: playlist.name,
        mood: playlist.mood,
        isSystem: playlist.isSystem,
        createdAt: playlist.createdAt,
    }));
    res.status(200).json(new OkResponse(data));
});