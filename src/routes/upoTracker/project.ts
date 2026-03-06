import express from "express"
import {
  roiListProjectSchema,
  dailyListProject,
  hotListProject,
  gainerListProject,
  roiListProject,
  heatmapListProjectSchema,
  heatmapListProject,
  recentListProject,
  listProjectSchema,
  listProject,
  infoProject,
  keyMetricsProject,
  priceRangeProject,
  tvlProject,
  metricsProject,
  vestingScheduleProject,
  vestingProject,
  securityProject,
  publicSalesProject,
  fundraisingProject,
  tokenUnlocksProject,
  tokenUnlocksPast
} from "../../controllers/upoTracker/project"

const router = express.Router()

router.get("/daily", dailyListProject)
router.get("/hot", hotListProject)
router.get("/gainer/:period", gainerListProject)
router.post("/roi", roiListProjectSchema, roiListProject)
router.post("/heatmap", heatmapListProjectSchema, heatmapListProject)
router.get("/recent", recentListProject)
router.post("/list", listProjectSchema, listProject)
router.get("/info/:projectslug", infoProject)
router.get("/key-metrics/:projectslug", keyMetricsProject)
router.get("/price-range/:projectslug", priceRangeProject)
router.get("/tvl/:projectslug", tvlProject)
router.get("/metrics/:projectslug", metricsProject)
router.get("/vesting-schedule/:projectslug", vestingScheduleProject)
router.get("/vesting/:projectslug", vestingProject)
router.get("/security/:projectslug", securityProject)
router.get("/public-sales/:projectslug", publicSalesProject)
router.get("/fundraising/:projectslug", fundraisingProject)
router.post("/token-unlocks", tokenUnlocksProject)
router.post("/token-unlocks/past", tokenUnlocksPast)

export default router