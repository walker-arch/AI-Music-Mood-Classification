import { Router } from "express";
import { asyncHandler } from '@repo/responsehandler';
import { getPlaylist } from "../../controllers";
import { createProxyMiddleware } from "http-proxy-middleware";

export const router = Router();

router.get("/get-playlist", asyncHandler(getPlaylist));
router.post("/upload-song", createProxyMiddleware({
    target: `http://localhost:3011`,
    changeOrigin: true,
    pathRewrite: {
        '^/api/v1/upload-song': ''
    }
}));