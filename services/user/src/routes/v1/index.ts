import express from "express"
import { changePassword, getInfo, updateUser } from "../../controllers/user.controller"

const router = express.Router()

router.get("/me", getInfo)
router.put("/me", updateUser)
router.put("/password", changePassword)

export { router }

