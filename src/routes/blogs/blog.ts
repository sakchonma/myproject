import express from "express"
import {
  DetailBlogSchema,
  DetailBlog,
  ListBlogSchema,
  ListBlog,
  LikeBlogSchema,
  LikeBlog,
  ShareBlogSchema,
  ShareBlog,
  DislikeBlogSchema,
  DislikeBlog,
  ReportBlogSchema,
  ReportBlog,
  ListTrendingBlogSchema,
  ListTrendingBlog,
  ListHighlightBlogSchema,
  ListHighlightBlog,
  ListRelatedBlogSchema,
  ListRelatedBlog,
  UpdateBlogContractSchema,
  UpdateBlogContract,
  UpdateIsPublishBlogSchema,
  UpdateIsPublishBlog,
  ListLikedBlogSchema,
  ListLikedBlog,
  ListPurchaseBlogSchema,
  ListPurchaseBlog,
  RefreshBlogPrice
} from "../../controllers/blog/blog"
import authorize from "../../middlewares/authorize"
import checkAuthorize from "../../middlewares/checkAuthorize"

const router = express.Router()

router.post("/detail", checkAuthorize, DetailBlogSchema, DetailBlog)
router.post("/list", checkAuthorize, ListBlogSchema, ListBlog)
router.put("/like", authorize(), LikeBlogSchema, LikeBlog)
router.put("/dislike", authorize(), DislikeBlogSchema, DislikeBlog)
router.put("/share", checkAuthorize, ShareBlogSchema, ShareBlog)
router.post("/report", authorize(), ReportBlogSchema, ReportBlog)
router.post("/listtrending", checkAuthorize, ListTrendingBlogSchema, ListTrendingBlog)
router.post("/listhighlight", checkAuthorize, ListHighlightBlogSchema, ListHighlightBlog)
router.post("/listrelated", checkAuthorize, ListRelatedBlogSchema, ListRelatedBlog)
router.put("/update/blogcontract", authorize(), UpdateBlogContractSchema, UpdateBlogContract)
router.put("/update/publish", authorize(), UpdateIsPublishBlogSchema, UpdateIsPublishBlog)
router.post("/listliked", authorize(), ListLikedBlogSchema, ListLikedBlog)
router.post("/list/purchaseblog", authorize(), ListPurchaseBlogSchema, ListPurchaseBlog)
router.get("/refreshprice/:blogId", RefreshBlogPrice)

export default router