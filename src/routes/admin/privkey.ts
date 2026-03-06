import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreateKey,
  CreateKeySchema,
  ListKey,
  SetStatusSchema,
  SetStatus
} from "../../controllers/privkey"

const router = express.Router()
router.get("/list", ListKey)
router.post("/genkey", authorizeAdmin(), CreateKeySchema, CreateKey)
router.post("/setstatus", authorizeAdmin(), SetStatusSchema, SetStatus)

export default router