import express from "express"
import {
  CreateBlogTempSchema,
  CreateBlogTemp,
  UpdateBlogTempSchema,
  UpdateBlogTemp,
  DeleteBlogTempSchema,
  DeleteBlogTemp,
  DetailBlogTempSchema,
  DetailBlogTemp,
  ListBlogTempSchema,
  ListBlogTemp,
  ListDonateBlogTempSchema,
  ListDonateBlogTemp,
  ListRewardBlogTempSchema,
  ListRewardBlogTemp,
  ClaimBlogTempRewardSchema,
  ClaimBlogTempReward,
  ClaimFollowReward,
  GetFollowReward,
  ListBlogTempForRepresentativeSchema,
  ListBlogTempForRepresentative,
  ListMyEditorSchema,
  ListMyEditor,
  ListMyEditorBlogTempSchema,
  ListMyEditorBlogTemp,
  ListMyOwnerSchema,
  ListMyOwner,
  ListMyOwnerBlogTempSchema,
  ListMyOwnerBlogTemp
} from "../../controllers/blog/blogTemp"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/create", authorize(), CreateBlogTempSchema, CreateBlogTemp)
router.put("/update", authorize(), UpdateBlogTempSchema, UpdateBlogTemp)
router.delete("/delete", authorize(), DeleteBlogTempSchema, DeleteBlogTemp)
router.post("/detail", authorize(), DetailBlogTempSchema, DetailBlogTemp)
router.post("/list/owner", authorize(), ListBlogTempSchema, ListBlogTemp)
router.post("/donate/list", authorize(), ListDonateBlogTempSchema, ListDonateBlogTemp)
router.post("/claim", authorize(), ClaimBlogTempRewardSchema, ClaimBlogTempReward)
router.post("/claim/follow", authorize(), ClaimFollowReward)
router.get("/follow/reward", authorize(), GetFollowReward)
router.post("/listreward", authorize(), ListRewardBlogTempSchema, ListRewardBlogTemp)
router.post("/list/representative", authorize(), ListBlogTempForRepresentativeSchema, ListBlogTempForRepresentative)
router.post("/list/myeditor", authorize(), ListMyEditorSchema, ListMyEditor)
router.post("/list/myeditorblog", authorize(), ListMyEditorBlogTempSchema, ListMyEditorBlogTemp)
router.post("/list/myowner", authorize(), ListMyOwnerSchema, ListMyOwner)
router.post("/list/myownerblog", authorize(), ListMyOwnerBlogTempSchema, ListMyOwnerBlogTemp)

export default router