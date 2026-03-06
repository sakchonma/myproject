import express from "express"
import {
  DetailProjectSchema,
  DetailProject,
  ListProjectSchema,
  ListProject,
  FollowProjectSchema,
  FollowProject,
  LikeProject,
  LikeProjectSchema,
  ListPartnerSchema,
  ListPartner,
  ListRoadmapSchema,
  ListRoadmap,
  ListArticleSchema,
  ListArticle,
  ListProjectFollowSchema,
  ListProjectFollow,
  ListTeamAndAdvisorSchema,
  ListTeamAndAdvisor
} from "../controllers/project/project"
import authorize from "../middlewares/authorize"
import checkAuthorize from "../middlewares/checkAuthorize"

const router = express.Router()
//project
router.post("/detail", checkAuthorize, DetailProjectSchema, DetailProject)
router.post("/list", ListProjectSchema, ListProject)
router.put("/like", authorize(), LikeProjectSchema, LikeProject)
router.put("/follow", authorize(), FollowProjectSchema, FollowProject)
router.post("/listfollow", authorize(), ListProjectFollowSchema, ListProjectFollow)
//partner
router.post("/partner/list", ListPartnerSchema, ListPartner)
//roadmap
router.post("/roadmap/list", ListRoadmapSchema, ListRoadmap)
//article
router.post("/article/list", ListArticleSchema, ListArticle)
//teamAndAdvisor
router.post("/teamandadvisor/list", ListTeamAndAdvisorSchema, ListTeamAndAdvisor)


export default router