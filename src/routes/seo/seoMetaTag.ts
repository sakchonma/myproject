import express from "express"
import {
    DetailSeoMetaTagSchema,
    DetailSeoMetaTag
} from "../../controllers/seo/seoMetaTag"

const router = express.Router()

router.post("/detail", DetailSeoMetaTagSchema, DetailSeoMetaTag)

export default router