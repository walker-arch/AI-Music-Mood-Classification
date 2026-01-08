import { asyncHandler, OkResponse } from "@repo/responsehandler";
import { NextFunction, Request, Response } from "express";
import { llmClassify } from "../utils/llm.service";


export const getRecomandations = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const { weather } = req.query;
    const time = new Date().toISOString();

    const mood = await llmClassify(time, weather as string);

    res.status(200).json(new OkResponse({ mood }));
});