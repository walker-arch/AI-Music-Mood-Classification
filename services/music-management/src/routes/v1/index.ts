import express from "express"
import { createSong, getSong, getSongs, markSongAsProcessed, toggleSongActivation, updateSongs } from "../../controllers/musicManagement.controller"
import { AdminOnly } from "@repo/helper"

const router = express.Router()

router.post("/", createSong)
router.get("/:id", getSong)
router.get("/", getSongs)
router.put("/:id", AdminOnly, updateSongs)
router.put("/:id/activate", toggleSongActivation)

// worker routes
router.put("/:id/processed", markSongAsProcessed)

export { router }

