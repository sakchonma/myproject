import express from "express"
import {
  CreateSeoPageSchema,
  CreateSeoPage,
  UpdateSeoPageSchema,
  UpdateSeoPage,
  DeleteSeoPage,
  ActiveSeoPageSchema,
  ActiveSeoPage,
  ListSeoPageSchema,
  ListSeoPage,
  ListAllSeoPage
} from "../../../controllers/admin/seo/page"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateSeoPageSchema, CreateSeoPage)
router.put("/update", authorizeAdmin(), UpdateSeoPageSchema, UpdateSeoPage)
router.delete("/delete/:id", authorizeAdmin(), DeleteSeoPage)
router.put("/active", authorizeAdmin(), ActiveSeoPageSchema, ActiveSeoPage)
router.post("/list", authorizeAdmin(), ListSeoPageSchema, ListSeoPage)
router.get("/listall", authorizeAdmin(), ListAllSeoPage)

export default router
