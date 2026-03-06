import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  TagCreate,
  TagCreateSchema,
  TagUpdateSchema,
  TagUpdate,
  TagListSchema,
  GetListTag,
  DeleteTag
} from "../../controllers/admin/tags"

const router = express.Router()
router.post("/create", authorizeAdmin(), TagCreateSchema, TagCreate)
router.put("/update", authorizeAdmin(), TagUpdateSchema, TagUpdate)
router.post("/list", authorizeAdmin(), TagListSchema, GetListTag)
router.delete("/delete/:tag", authorizeAdmin(), DeleteTag)

export default router