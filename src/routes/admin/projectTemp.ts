import express from "express"
import {
  DetailProject,
  ListProjectSchema,
  ListProject,
  ApproveProjectSchema,
  ApproveProject,
  ListUnverifyExchange,
  UpdateProjectSchema,
  UpdateProject,
  FetchFromCoinMarketCap,
  FetchFromCoinMarketCapSchema,
  FetchDataFromUAT
} from "../../controllers/admin/project/projectTemp"
import {
  ListRoadmapSchema,
  ListRoadmap,
  ApproveRoadmapSchema,
  ApproveRoadmap,
  RoadmapSwapSchema,
  RoadmapSwap
} from "../../controllers/admin/project/roadmapTemp"
import {
  ListPartnerSchema,
  ListPartner,
  ApprovePartnerSchema,
  ApprovePartner,
  PartnerSwapSchema,
  PartnerSwap
} from "../../controllers/admin/project/partnerTemp"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  ListArticleSchema,
  ListArticle,
  ApproveArticleSchema,
  ApproveArticle,
  UpdateArticleSchema,
  UpdateArticle,
  ArticleSwapSchema,
  ArticleSwap
} from "../../controllers/admin/project/articleTemp"
import {
  ListTeamAndAdvisorSchema,
  ListTeamAndAdvisor,
  ApproveTeamAndAdvisorSchema,
  ApproveTeamAndAdvisor,
  TeamAndAdvisorSwapSchema,
  TeamAndAdvisorSwap
} from "../../controllers/admin/teamAndAdvisor"

const router = express.Router()
//project
router.get("/:id", authorizeAdmin(), DetailProject)
router.post("/list", authorizeAdmin(), ListProjectSchema, ListProject)
router.put("/approve-reject", authorizeAdmin(), ApproveProjectSchema, ApproveProject)
router.put("/update", authorizeAdmin(), UpdateProjectSchema, UpdateProject)
router.post("/fromcoinmarketcap", authorizeAdmin(), FetchFromCoinMarketCapSchema, FetchFromCoinMarketCap)
router.post("/fromuat", authorizeAdmin(), FetchDataFromUAT)
//roadmap
router.post("/roadmap/list", authorizeAdmin(), ListRoadmapSchema, ListRoadmap)
router.put("/roadmap/approve-reject", authorizeAdmin(), ApproveRoadmapSchema, ApproveRoadmap)
router.put("/roadmap/swap", authorizeAdmin(), RoadmapSwapSchema, RoadmapSwap)
//partner 
router.post("/partner/list", authorizeAdmin(), ListPartnerSchema, ListPartner)
router.put("/partner/approve-reject", authorizeAdmin(), ApprovePartnerSchema, ApprovePartner)
router.put("/partner/swap", authorizeAdmin(), PartnerSwapSchema, PartnerSwap)
//article
router.post("/article/list", authorizeAdmin(), ListArticleSchema, ListArticle)
router.put("/article/approve-reject", authorizeAdmin(), ApproveArticleSchema, ApproveArticle)
router.put("/article/update", authorizeAdmin(), UpdateArticleSchema, UpdateArticle)
router.put("/article/swap", authorizeAdmin(), ArticleSwapSchema, ArticleSwap)

router.get("/exchange/list/unverify", authorizeAdmin(), ListUnverifyExchange)

// teamAndAdvisor
router.post("/teamandadvisor/list", authorizeAdmin(), ListTeamAndAdvisorSchema, ListTeamAndAdvisor)
router.put("/teamandadvisor/approve-reject", authorizeAdmin(), ApproveTeamAndAdvisorSchema, ApproveTeamAndAdvisor)
router.put("/teamandadvisor/swap", authorizeAdmin(), TeamAndAdvisorSwapSchema, TeamAndAdvisorSwap)

export default router