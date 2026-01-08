import { asyncHandler, OkResponse } from "@repo/responsehandler";
import { NextFunction, Request, Response } from "express";
import { weatherAPI } from "../utils/weatherAPI";
import { ValidationError } from "@repo/errorhandler";


export const getWeather = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { long, lat } = req.query;

    if (typeof lat !== "string" || typeof long !== "string") {
        throw new ValidationError("Latitude and longitude are required as query parameters.");
    }

    const weather = await weatherAPI(Number(long).toFixed(4).toString(), Number(lat).toFixed(4).toString());
    res.status(200).json(new OkResponse({ weather }));
});