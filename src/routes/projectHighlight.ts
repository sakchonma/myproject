import express from "express"
import {
  ListHighlightSchema,
  ListHighlight,
} from "../controllers/project/projectHighlight"

const router = express.Router()

router.post("/list", ListHighlightSchema, ListHighlight)

export default router