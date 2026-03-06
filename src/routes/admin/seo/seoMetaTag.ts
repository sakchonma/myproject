import express from "express"
import {
    CreateSeoMetaTagSchema,
    CreateSeoMetaTag,
    UpdateSeoMetaTagSchema,
    UpdateSeoMetaTag,
    ListSeoMetaTagSchema,
    ListSeoMetaTag,
    DeleteSeoMetaTagSchema,
    DeleteSeoMetaTag,
    DetailSeoMetaTagSchema,
    DetailSeoMetaTag,
    GeneratePageAndSeoMetaTagSchema,
    GeneratePageAndSeoMetaTag
} from "../../../controllers/admin/seo/seoMetaTag"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"

const router = express.Router()

router.post("/create", authorizeAdmin(), CreateSeoMetaTagSchema, CreateSeoMetaTag)
router.put("/update", authorizeAdmin(), UpdateSeoMetaTagSchema, UpdateSeoMetaTag)
router.post("/list", authorizeAdmin(), ListSeoMetaTagSchema, ListSeoMetaTag)
router.delete("/delete", authorizeAdmin(), DeleteSeoMetaTagSchema, DeleteSeoMetaTag)
router.post("/detail", authorizeAdmin(), DetailSeoMetaTagSchema, DetailSeoMetaTag)
router.post("/autogen", authorizeAdmin(), GeneratePageAndSeoMetaTagSchema, GeneratePageAndSeoMetaTag)

export default router
