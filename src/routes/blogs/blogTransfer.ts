import express from "express"
import {
  CreateBlogTransferSchema,
  CreateBlogTransfer,
  UpdateBlogTransferSchema,
  UpdateBlogTransfer
} from "../../controllers/blog/blogTransfer"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/create", authorize(), CreateBlogTransferSchema, CreateBlogTransfer)
router.put("/update", authorize(), UpdateBlogTransferSchema, UpdateBlogTransfer)

export default router