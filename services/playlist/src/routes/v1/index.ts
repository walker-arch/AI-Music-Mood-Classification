import express from "express"
import { createSystemPlaylist, getPlaylist, getPlaylistByMood, getPlaylists } from "../../controllers/playlist.controller"

const router = express.Router()

router.post("/system", createSystemPlaylist)
router.get("/:id", getPlaylist)
router.get("/mood/:mood", getPlaylistByMood)
router.get("/", getPlaylists)

export { router }
