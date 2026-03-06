import express from "express"
import {
  ListLootboxProjectSchema,
  ListLootboxProject,
} from "../../../controllers/testnet/openapi/lootBox"
import authOpenApi from "../../../middlewares/authOpenApi"

const router = express.Router()
router.post("/project/list", authOpenApi("LootBox"), ListLootboxProjectSchema, ListLootboxProject)

export default router