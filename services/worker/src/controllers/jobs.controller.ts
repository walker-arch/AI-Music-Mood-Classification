import { validateSchema } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler, CreatedResponse, OkResponse } from "@repo/responsehandler";
import { ObjectIdSchema } from '@repo/types';
import { NextFunction, Request, Response } from "express";


export const classifyAudioJobHandler = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    // TODO: Uncomment above and remove below when implementing actual DB call

    res.status(200).json(new OkResponse("Audio classification job submitted successfully"/*, playlist*/));
});

export const transcribeLyricsJobHandler = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    // TODO: Uncomment above and remove below when implementing actual DB call

    res.status(200).json(new OkResponse("Lyrics transcription job submitted successfully"/*, playlist*/));
});

export const fuseMoodJobHandler = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    // TODO: Uncomment above and remove below when implementing actual DB call

    res.status(200).json(new OkResponse("Mood fusion job submitted successfully"/*, playlist*/));
});