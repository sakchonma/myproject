import express from "express"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"
import {
  UpdateStatusBlog,
  UpdateStatusBlogSchema,
  DetailBlogTemp,
  ListBlogTempSchema,
  ListBlogTemp,
  UpdateBlogTempSchema,
  UpdateBlogTemp,
  DeleteBlogTempSchema,
  DeleteBlogTemp,
  BanBlogTempSchema,
  BanBlogTemp,
  HighlightBlogTempSchema,
  HighlightBlogTemp
} from "../../../controllers/admin/blog/blogTemp"

const router = express.Router()
router.put("/update/status", authorizeAdmin(), UpdateStatusBlogSchema, UpdateStatusBlog)
router.get("/detail/:blogTempId", authorizeAdmin(), DetailBlogTemp)
router.post("/list", authorizeAdmin(), ListBlogTempSchema, ListBlogTemp)
router.put("/update", authorizeAdmin(), UpdateBlogTempSchema, UpdateBlogTemp)
router.delete("/delete", authorizeAdmin(), DeleteBlogTempSchema, DeleteBlogTemp)
router.put("/ban", authorizeAdmin(), BanBlogTempSchema, BanBlogTemp)
router.put("/highlight", authorizeAdmin(), HighlightBlogTempSchema, HighlightBlogTemp)

export default router
