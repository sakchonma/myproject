import express from "express"
import {
  CreateBlogCommentSchema,
  CreateBlogComment,
  ListBlogCommentSchema,
  ListBlogComment,
  LikeBlogCommentSchema,
  LikeBlogComment,
  DislikeBlogCommentSchema,
  DislikeBlogComment,
  ReportBlogCommentSchema,
  ReportBlogComment
} from "../../controllers/blog/blogComment"
import authorize from "../../middlewares/authorize"
import checkAuthorize from "../../middlewares/checkAuthorize"

const router = express.Router()

router.post("/create", authorize(), CreateBlogCommentSchema, CreateBlogComment)
router.post("/list", checkAuthorize, ListBlogCommentSchema, ListBlogComment)
router.put("/like", authorize(), LikeBlogCommentSchema, LikeBlogComment)
router.put("/dislike", authorize(), DislikeBlogCommentSchema, DislikeBlogComment)
router.put("/report", authorize(), ReportBlogCommentSchema, ReportBlogComment)
export default router