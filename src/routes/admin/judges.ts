import express from "express"
import {
  JudgesDetail,
  UpdateStatusJudges,
  UpdateStatusSchema,
  ListJudgsProfileSchema,
  ListJudgsProfile
} from "../../controllers/admin/judges"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/update-status", authorizeAdmin(), UpdateStatusSchema, UpdateStatusJudges)
router.get("/detail/:address", authorizeAdmin(), JudgesDetail)
router.post("/list", authorizeAdmin(), ListJudgsProfileSchema, ListJudgsProfile)

export default router