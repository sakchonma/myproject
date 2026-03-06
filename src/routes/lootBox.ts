import express from "express"
import {
  CreateLootBox,
  CreateLootBoxSchema
} from "../controllers/lootBox"
import authorize from "../middlewares/authorize"

const router = express.Router()

router.post("/create", authorize(), CreateLootBoxSchema, CreateLootBox)

export default router