import express from "express"
import {
  ListBlogProjectSchema,
  ListBlogProject,
  DetailBlogProject
} from "../controllers/blogProject"

const router = express.Router()

router.post("/list", ListBlogProjectSchema, ListBlogProject)
router.get("/:id", DetailBlogProject)

export default router
