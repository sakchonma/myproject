import express from "express"
import {
  UpdateTime,
  UpdateTimeSchema
} from "../../controllers/admin/ownerStaked"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.put("/increasetime", authorizeAdmin(), UpdateTimeSchema, UpdateTime)

export default router