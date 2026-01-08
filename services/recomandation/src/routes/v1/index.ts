import express from "express"
import { getRecomandations } from "../../controllers/recomandation.controller"

const router = express.Router()

router.get("/", getRecomandations)

export { router }

