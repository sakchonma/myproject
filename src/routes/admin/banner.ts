import express from "express"
import {
  ProjectBannerCreateSchema,
  ProjectAdminCreateBanner,
  ProjectBannerSwapSchema,
  ProjectAdminSwapBanner,
  ProjectBannerListAdminSchema,
  ProjectListBannerAdmin,
  ProjectBannerDeleteSchema,
  ProjectBannerDeleteAdmin,
  ProjectUpdateBannerSchema,
  ProjectUpdateBanner,
  ProjectUpdateBannerStatusSchema,
  ProjectUpdateBannerStatus,
  ApproveBannerSchema,
  ApproveBanner,
  ProjectAdminSwapListBanner,
} from "../../controllers/admin/banner"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
const router = express.Router()

// admin create banner
router.post("/create",
  authorizeAdmin(),
  ProjectBannerCreateSchema,
  ProjectAdminCreateBanner
)

// admin list banner for swap
router.get("/swap/list/:type",
  authorizeAdmin(),
  ProjectAdminSwapListBanner
)

// admin update banner swap
router.put("/swap",
  authorizeAdmin(),
  ProjectBannerSwapSchema,
  ProjectAdminSwapBanner
)

// admin list banner
router.post("/list",
  authorizeAdmin(),
  ProjectBannerListAdminSchema,
  ProjectListBannerAdmin
)

// admin delete banner
router.delete("/delete",
  authorizeAdmin(),
  ProjectBannerDeleteSchema,
  ProjectBannerDeleteAdmin
)

//admin update banner
router.put("/update", authorizeAdmin(), ProjectUpdateBannerSchema, ProjectUpdateBanner)
router.put("/status", authorizeAdmin(), ProjectUpdateBannerStatusSchema, ProjectUpdateBannerStatus)
router.put("/approve-reject", authorizeAdmin(), ApproveBannerSchema, ApproveBanner)



export default router