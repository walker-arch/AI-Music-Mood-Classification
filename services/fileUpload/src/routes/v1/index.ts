import { AdminOnly } from "@repo/helper";
import express from "express";
import multer from "multer";
import { deleteFile, getFile, securedPlaybackUrl, uploadFile } from "../../controllers/fileUpload.controller";

const router = express.Router()

const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload-song", upload.single("file"), uploadFile)
router.get("/:id", getFile)
router.get("/:id/presigned", securedPlaybackUrl)
router.delete("/:id", AdminOnly, deleteFile)

export { router };

