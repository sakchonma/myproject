import express from "express"
import {
  ListHolderSchema,
  ListTokenHolder,
  ListHolderWhalesSchema,
  ListHolderWhales
} from "../controllers/tokenHolder"

const router = express.Router()

router.post("/list", ListHolderSchema, ListTokenHolder)
router.post("/listholder", ListHolderWhalesSchema, ListHolderWhales)

export default router
