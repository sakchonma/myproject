import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreateSystemScoreSchema,
  CreateSystemScore,
  UpdateSystemScoreSchema,
  UpdateSystemScore,
  DetailSystemScoreSchema,
  DetailSystemScore
} from "../../controllers/admin/analysisScore"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateSystemScoreSchema, CreateSystemScore)
router.put("/update", authorizeAdmin(), UpdateSystemScoreSchema, UpdateSystemScore)
router.post("/score", authorizeAdmin(), DetailSystemScoreSchema, DetailSystemScore)

export default router
