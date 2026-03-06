import express from "express"
import {
  CreateProject,
  CreateProjectSchema,
  UpdateProjectSchema,
  UpdateProject,
  DetailProject,
  ListProjectSchema,
  ListProject,
  SendCodeEmailSchema,
  SendCodeEmailJudges,
  GetListByIdCoinMarketCap,
  ListProjectFromSchema,
  ListProjectFrom,
  ApproveProjectFromSchema,
  ApproveProjectFrom
} from "../controllers/project/projectTemp"
import {
  CreateRoadMapSchema,
  CreateRoadmap,
  UpdateRoadMapSchema,
  UpdateRoadmap,
  ListRoadmapSchema,
  ListRoadmap,
  DeleteRoadmapSchema,
  DeleteRoadmap
} from "../controllers/project/roadmapTemp"
import {
  CreatePartnerSchema,
  CreatePartner,
  UpdatePartnerSchema,
  UpdatePartner,
  ListPartnerSchema,
  ListPartner,
  DeletePartnerSchema,
  DeletePartner
} from "../controllers/project/partnerTemp"
import {
  CreateArticleSchema,
  CreateArticle,
  UpdateArticleSchema,
  UpdateArticle,
  ListArticleSchema,
  ListArticle,
  DeleteArticleSchema,
  DeleteArticle
} from "../controllers/project/articleTemp"
import {
  CreateTeamAndAdvisorSchema,
  CreateTeamAndAdvisor,
  UpdateTeamAndAdvisorSchema,
  UpdateTeamAndAdvisor,
  ListTeamAndAdvisorSchema,
  ListTeamAndAdvisor,
  DeleteTeamAndAdvisorSchema,
  DeleteTeamAndAdvisor
} from "../controllers/teamAndAdvisor"
import authorize from "../middlewares/authorize"

const router = express.Router()
//project
router.post("/create", authorize(), CreateProjectSchema, CreateProject)
router.put("/update", authorize(), UpdateProjectSchema, UpdateProject)
router.get("/:id", authorize(), DetailProject)
router.post("/list", authorize(), ListProjectSchema, ListProject)
router.post("/sendmail/verify", authorize(), SendCodeEmailSchema, SendCodeEmailJudges)
router.get("/coinmarketcap/list", GetListByIdCoinMarketCap)
//roadmap
router.post("/roadmap/create", authorize(), CreateRoadMapSchema, CreateRoadmap)
router.put("/roadmap/update", authorize(), UpdateRoadMapSchema, UpdateRoadmap)
router.post("/roadmap/list", authorize(), ListRoadmapSchema, ListRoadmap)
router.delete("/roadmap/delete", authorize(), DeleteRoadmapSchema, DeleteRoadmap)
//partner
router.post("/partner/create", authorize(), CreatePartnerSchema, CreatePartner)
router.put("/partner/update", authorize(), UpdatePartnerSchema, UpdatePartner)
router.post("/partner/list", authorize(), ListPartnerSchema, ListPartner)
router.delete("/partner/delete", authorize(), DeletePartnerSchema, DeletePartner)
//article
router.post("/article/create", authorize(), CreateArticleSchema, CreateArticle)
router.put("/article/update", authorize(), UpdateArticleSchema, UpdateArticle)
router.post("/article/list", authorize(), ListArticleSchema, ListArticle)
router.delete("/article/delete", authorize(), DeleteArticleSchema, DeleteArticle)
//teamAndAdvisor
router.post("/teamandadvisor/create", authorize(), CreateTeamAndAdvisorSchema, CreateTeamAndAdvisor)
router.put("/teamandadvisor/update", authorize(), UpdateTeamAndAdvisorSchema, UpdateTeamAndAdvisor)
router.post("/teamandadvisor/list", authorize(), ListTeamAndAdvisorSchema, ListTeamAndAdvisor)
router.delete("/teamandadvisor/delete", authorize(), DeleteTeamAndAdvisorSchema, DeleteTeamAndAdvisor)

router.post("/projectfrom/list", authorize(), ListProjectFromSchema, ListProjectFrom)
router.put("/projectfrom/approve", authorize(), ApproveProjectFromSchema, ApproveProjectFrom)

export default router