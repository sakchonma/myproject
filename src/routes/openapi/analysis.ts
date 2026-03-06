import express from "express"
import {
  listTransactionToken,
  ownerMarketingAnalysis,
  ownerHeatmapAnalysis,
  ownerScoreSystem,
  ownerOfficialAnalysis,
  ownerListHolderAnalysis,
  ownerProductAnalysis,
  ownerProductPerformanceAnalysis,
  ownerProductAccessAnalysis,
  ownerProductBestPracticesAnalysis,
  ownerProductSeoAnalysis,
  ownerProductHeaderAnalysis,
  ownerVotingAnalysis,
  ownerProjectRankingAnalysis
} from "../../controllers/openapi/analysis"

const router = express.Router()

router.get("/transactionToken", listTransactionToken)
router.get("/marketing", ownerMarketingAnalysis)
router.get("/heatmap", ownerHeatmapAnalysis)
router.get("/scoresystem", ownerScoreSystem)
router.get("/official", ownerOfficialAnalysis)
router.get("/listholder", ownerListHolderAnalysis)
router.get("/product", ownerProductAnalysis)
router.get("/product/performance", ownerProductPerformanceAnalysis)
router.get("/product/accessibility", ownerProductAccessAnalysis)
router.get("/product/bestpractices", ownerProductBestPracticesAnalysis)
router.get("/product/seo", ownerProductSeoAnalysis)
router.get("/product/header", ownerProductHeaderAnalysis)
router.get("/voting", ownerVotingAnalysis)
router.get("/project/ranking", ownerProjectRankingAnalysis)

export default router
