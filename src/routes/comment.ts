import express from "express"
import authorize from "../middlewares/authorize"
import checkAuthorize from "../middlewares/checkAuthorize"
import {
  CommentCreateSchema,
  CommentCreate,
  CommentLikeSchema,
  CommentLike,
  CommentDisLikeSchema,
  CommentDisLike,
  CommentReportSchema,
  CommentReport,
  CommentListSchema,
  CommentList
} from "../controllers/comment"

const router = express.Router()
router.post("/create", authorize(), CommentCreateSchema, CommentCreate)
router.put("/like", authorize(), CommentLikeSchema, CommentLike)
router.put("/dislike", authorize(), CommentDisLikeSchema, CommentDisLike)
router.put("/report", authorize(), CommentReportSchema, CommentReport)
router.post("/list", checkAuthorize, CommentListSchema, CommentList)

export default router
