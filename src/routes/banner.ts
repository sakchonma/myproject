import express from "express"
import {
  GetProjectBannerHeader,
  ProjectListBannerFooter,
  CreateOwnderBannerSchema,
  CreateOwnderBanner,
  UpdateOwnderBannerSchema,
  UpdateOwnderBanner,
  ListBannerSchema,
  ListBanner,
  DeleteBannerSchema,
  DeleteBanner,
  CountBannerList,
  ListBannerByOwnerSchema,
  ListBannerByOwner,
  BannerTournament,
} from "../controllers/banner"
import authorize from "../middlewares/authorize"
const router = express.Router()

router.get("/header", GetProjectBannerHeader)
router.get("/list/footer", ProjectListBannerFooter)
// Owner Banner
router.post("/create", authorize(), CreateOwnderBannerSchema, CreateOwnderBanner)
router.put("/update", authorize(), UpdateOwnderBannerSchema, UpdateOwnderBanner)
router.post("/list", ListBannerSchema, ListBanner)
router.post("/list/owner", authorize(), ListBannerByOwnerSchema, ListBannerByOwner,)
router.delete("/delete", authorize(), DeleteBannerSchema, DeleteBanner)
router.get("/dateList", authorize(), CountBannerList)
// Tournament Banner
router.post("/tournament", authorize(), BannerTournament)

export default router