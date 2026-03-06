import express from "express"
import {
  GetListTopTag,
  GetListTopTagSchema,
  GetTagList,
  GetTagListSchema
} from "../controllers/tag"

const router = express.Router()
router.post("/list", GetTagListSchema, GetTagList)
router.post("/list/top", GetListTopTagSchema, GetListTopTag)

export default router