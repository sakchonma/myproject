import express from "express"
import {
    BanBlogCommentSchema,
    BanBlogComment,
    ListReportBlogCommentSchema,
    ListReportBlogComment
} from "../../../controllers/admin/blog/blogComment"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"

const router = express.Router()

router.post("/ban", authorizeAdmin(), BanBlogCommentSchema, BanBlogComment)
router.post("/list/report", authorizeAdmin(), ListReportBlogCommentSchema, ListReportBlogComment)

export default router