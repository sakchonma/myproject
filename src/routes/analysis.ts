import express from "express"
import {
  marketingSchema,
  marketingAnalysis,
  ownerMarketingSchema,
  ownerMarketingAnalysis,
  ownerHeatmapSchema,
  ownerHeatmapAnalysis,
  OwnerScoreSystemSchema,
  OwnerScoreSystem,
  OfficialSchema,
  OfficialAnalysis,
  OwnerOfficialSchema,
  OwnerOfficialAnalysis,
  ProductSchema,
  ProductAnalysis,
  OwnerProductSchema,
  OwnerProductAnalysis,
  OwnerPerformanceAnalysis,
  OwnerListTransactionTokenForDownload,
  OwnerHeatmapAnalysisForDownload,
  OwnerMentionedDayAnalysisForDownloadSchema,
  OwnerMentionedDayAnalysisForDownload,
  ListHolderForDownloadSchema,
  ListTokenHolderForDownload,
  OwnerAccessAnalysis,
  OwnerBestPracticeAnalysis,
  OwnerSeoAnalysis,
  checkPermissionsSchema,
  checkPermissions,
  OwnerVoting,
  OwnerVotingSchema,
  OwnerMarketingAnalysisDownload,
  OwnerOfficialAnalysisDownload,
  OwnerScoreSystemDownload,
  OwnerProductLightHouseAnalysis,
  OwnerProductHeaderAnalysis,
  OwnerProjectRanking,
  OwnerProjectRankingSchema
} from "../controllers/analysis"
import authorize from "../middlewares/authorize"
import {
  ListTransactionTokenSchema
} from "../controllers/transactionToken";


const router = express.Router()

router.post("/user/marketing", marketingSchema, marketingAnalysis)
router.post("/user/official", OfficialSchema, OfficialAnalysis)
router.post("/user/product", ProductSchema, ProductAnalysis)

router.post("/owner/marketing", authorize(), ownerMarketingSchema, ownerMarketingAnalysis)
router.post("/owner/marketing/heatmap", authorize(), ownerHeatmapSchema, ownerHeatmapAnalysis)

router.post("/owner/official", authorize(), OwnerOfficialSchema, OwnerOfficialAnalysis)
router.post("/owner/product", authorize(), OwnerProductSchema, OwnerProductAnalysis)
router.post("/owner/product/performance", authorize(), OwnerProductSchema, OwnerPerformanceAnalysis)
router.post("/owner/product/accessibility", authorize(), OwnerProductSchema, OwnerAccessAnalysis)
router.post("/owner/product/bestpractices", authorize(), OwnerProductSchema, OwnerBestPracticeAnalysis)
router.post("/owner/product/seo", authorize(), OwnerProductSchema, OwnerSeoAnalysis)
router.post("/owner/product/lighthouse", authorize(), OwnerProductSchema, OwnerProductLightHouseAnalysis)
router.post("/owner/product/header", authorize(), OwnerProductSchema, OwnerProductHeaderAnalysis)
router.post("/owner/project/ranking", authorize(), OwnerProjectRankingSchema, OwnerProjectRanking)

router.post("/owner/system/score", authorize(), OwnerScoreSystemSchema, OwnerScoreSystem)
router.post("/owner/voting", authorize(), OwnerVotingSchema, OwnerVoting)

router.post("/owner/list/active/download", authorize(), ListTransactionTokenSchema, OwnerListTransactionTokenForDownload)
router.post("/owner/marketing/heatmap/download", authorize(), ownerHeatmapSchema, OwnerHeatmapAnalysisForDownload)
router.post("/owner/mentioned/day/download", authorize(), OwnerMentionedDayAnalysisForDownloadSchema, OwnerMentionedDayAnalysisForDownload)
router.post("/owner/token-holders/download", authorize(), ListHolderForDownloadSchema, ListTokenHolderForDownload)
router.post("/owner/marketing/download", authorize(), ownerMarketingSchema, OwnerMarketingAnalysisDownload)
router.post("/owner/official/download", authorize(), OwnerOfficialSchema, OwnerOfficialAnalysisDownload)
router.post("/owner/system/score/download", authorize(), OwnerScoreSystemSchema, OwnerScoreSystemDownload)

router.post("/owner/permissions", authorize(), checkPermissionsSchema, checkPermissions)

export default router
