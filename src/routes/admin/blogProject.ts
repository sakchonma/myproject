import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreateBlogProjectSchema,
  CreateBlogProject,
  UpdateBlogProjectSchema,
  UpdateBlogProject,
  DeleteBlogProjectSchema,
  DeleteBlogProject,
  ListBlogProjectSchema,
  ListBlogProject,
  DetailBlogProject
} from "../../controllers/admin/blogProject"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateBlogProjectSchema, CreateBlogProject)
router.put("/update", authorizeAdmin(), UpdateBlogProjectSchema, UpdateBlogProject)
router.delete("/delete", authorizeAdmin(), DeleteBlogProjectSchema, DeleteBlogProject)
router.post("/list", authorizeAdmin(), ListBlogProjectSchema, ListBlogProject)
router.get("/:id", authorizeAdmin(), DetailBlogProject)

export default router
