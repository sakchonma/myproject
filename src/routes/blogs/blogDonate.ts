import express from "express"
const router = express.Router()

import {
  BlogDonateCreate,
  BlogDonateCreateSchema,
  GetDetailDonate
} from "../../controllers/blog/blogDonate"
import authorize from "../../middlewares/authorize"

router.post("/create", authorize(), BlogDonateCreateSchema, BlogDonateCreate)
router.get("/detail/:blogDonateId", authorize(), GetDetailDonate)

export default router