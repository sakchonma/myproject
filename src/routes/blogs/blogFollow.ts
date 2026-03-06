import express from "express"
import {
  BlogFollowSchema,
  BlogFollow,
  BlogFollowListSchema,
  BlogFollowList
} from "../../controllers/blog/blogFollow"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/", authorize(), BlogFollowSchema, BlogFollow)
router.post("/list", authorize(), BlogFollowListSchema, BlogFollowList)

export default router