import express from "express"
import {
  CommentListSchema,
  CommentList,
  AdminBanSchema,
  AdminCommentBan,
  CommentListReportSchema,
  CommentListReport
} from "../../controllers/admin/comment"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/list", authorizeAdmin(), CommentListSchema, CommentList)
router.put("/ban", authorizeAdmin(), AdminBanSchema, AdminCommentBan)
router.post("/list-report", authorizeAdmin(), CommentListReportSchema, CommentListReport)

export default router