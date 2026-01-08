import express from "express"
import { jobRouter } from "./jobs";

const router = express.Router()

router.use("/jobs", jobRouter);

export { router }

