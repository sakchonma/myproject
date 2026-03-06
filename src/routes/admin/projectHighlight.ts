import express from "express"
import {
  AddHighlightSchema,
  AddHighlight,
  RemoveHighlightSchema,
  RemoveHighlight,
  SwapHighlightSchema,
  SwapHighlight,
  ListHighlightSchema,
  ListHighlight,
} from "../../controllers/admin/project/projectHighlight"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()

router.post("/add", authorizeAdmin(), AddHighlightSchema, AddHighlight)
router.delete("/remove", authorizeAdmin(), RemoveHighlightSchema, RemoveHighlight)
router.put("/swap", authorizeAdmin(), SwapHighlightSchema, SwapHighlight)
router.post("/list", authorizeAdmin(), ListHighlightSchema, ListHighlight)
export default router