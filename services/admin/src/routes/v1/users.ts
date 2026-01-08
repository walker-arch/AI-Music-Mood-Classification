import { Router } from "express";
import { deleteUser, getAllUser, toggleBlockUser, updateRole } from "../../controllers/user.controller";

export const userRouter = Router()

userRouter.get("/", getAllUser)
userRouter.put("/:id/block", toggleBlockUser)
userRouter.delete("/:id", deleteUser)