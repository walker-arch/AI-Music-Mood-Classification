import { Router } from "express";
import { classifyAudioJobHandler, fuseMoodJobHandler, transcribeLyricsJobHandler } from "../../controllers/jobs.controller";

export const jobRouter = Router()

jobRouter.post("/classify-audio", classifyAudioJobHandler);
jobRouter.post("/transcribe-lyrics", transcribeLyricsJobHandler);
jobRouter.post("/fuse-mood", fuseMoodJobHandler);